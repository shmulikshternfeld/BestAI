using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using AiTools.Api.Core.Entities;
using AiTools.Api.Infrastructure.Data;
using Ganss.Xss;

namespace AiTools.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AiToolsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IOutputCacheStore _cache;

    public AiToolsController(AppDbContext context, IOutputCacheStore cache)
    {
        _context = context;
        _cache = cache;
    }

    [HttpGet]
    [EnableRateLimiting("Fixed")]
    [OutputCache(PolicyName = "ToolsList")]
    public async Task<ActionResult<IEnumerable<AiTool>>> GetTools(
        [FromQuery] Category? category,
        [FromQuery] PricingModel? pricing,
        [FromQuery] int? minHebrewRating)
    {
        var query = _context.AiTools.AsQueryable();

        if (category.HasValue)
            query = query.Where(t => t.Category == category.Value);

        if (pricing.HasValue)
            query = query.Where(t => t.PricingModel == pricing.Value);

        if (minHebrewRating.HasValue)
            query = query.Where(t => t.HebrewSupportRating >= minHebrewRating.Value);

        // Sort by Recommended then Date
        query = query
            .OrderByDescending(t => t.IsRecommended)
            .ThenByDescending(t => t.CreatedAt);

        return Ok(await query.ToListAsync());
    }

    [HttpGet("{slug}")]
    [EnableRateLimiting("Fixed")]
    // Cache individual items?
    public async Task<ActionResult<AiTool>> GetBySlug(string slug)
    {
        var tool = await _context.AiTools.FirstOrDefaultAsync(t => t.Slug == slug);
        if (tool == null) return NotFound();
        return tool;
    }

    [HttpGet("is-admin")]
    [Authorize]
    public async Task<ActionResult<bool>> IsAdmin()
    {
        var userEmail = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(userEmail)) return false;

        return await _context.SystemAdmins.AnyAsync(a => a.Email == userEmail);
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<AiTool>> CreateTool(AiTool tool)
    {
        var sanitizer = new HtmlSanitizer();
        tool.Name = sanitizer.Sanitize(tool.Name);
        tool.ShortDescription = sanitizer.Sanitize(tool.ShortDescription ?? string.Empty);
        tool.FullReview = sanitizer.Sanitize(tool.FullReview ?? string.Empty);
        tool.UsageGuide = sanitizer.Sanitize(tool.UsageGuide ?? string.Empty);

        // 1. Get user email from claims
        var userEmail = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;

        if (string.IsNullOrEmpty(userEmail))
        {
             return Unauthorized(new { message = "Email claim missing." });
        }

        // 2. Check if email exists in SystemAdmins table
        var isAdmin = await _context.SystemAdmins.AnyAsync(a => a.Email == userEmail);
        if (!isAdmin)
        {
            return Forbid();
        }


        // Slug auto-generation fallback
        if (string.IsNullOrEmpty(tool.Slug))
        {
            tool.Slug = GenerateSlug(tool.Name);
        }
        
        // Ensure Slug uniqueness
        if (await _context.AiTools.AnyAsync(t => t.Slug == tool.Slug))
        {
            return BadRequest(new { message = "Slug must be unique." });
        }

        _context.AiTools.Add(tool);
        await _context.SaveChangesAsync();
        await _cache.EvictByTagAsync("tools_list", default);
        
        return CreatedAtAction(nameof(GetBySlug), new { slug = tool.Slug }, tool);
    }

    [HttpGet("by-id/{id:guid}")]
    [EnableRateLimiting("Fixed")]
    public async Task<ActionResult<AiTool>> GetById(Guid id)
    {
        var tool = await _context.AiTools.FindAsync(id);
        if (tool == null) return NotFound();
        return tool;
    }

    [HttpPut("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> UpdateTool(Guid id, AiTool tool)
    {
        var sanitizer = new HtmlSanitizer();
        tool.Name = sanitizer.Sanitize(tool.Name);
        tool.ShortDescription = sanitizer.Sanitize(tool.ShortDescription ?? string.Empty);
        tool.FullReview = sanitizer.Sanitize(tool.FullReview ?? string.Empty);
        tool.UsageGuide = sanitizer.Sanitize(tool.UsageGuide ?? string.Empty);

        // Check admin permissions
        var userEmail = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(userEmail))
        {
            return Unauthorized(new { message = "Email claim missing." });
        }

        var isAdmin = await _context.SystemAdmins.AnyAsync(a => a.Email == userEmail);
        if (!isAdmin)
        {
            return Forbid();
        }

        // Validate ID match
        if (id != tool.Id)
        {
            return BadRequest(new { message = "ID mismatch." });
        }

        // Check if tool exists
        if (!await _context.AiTools.AnyAsync(t => t.Id == id))
        {
            return NotFound();
        }

        // Update slug if name changed
        if (string.IsNullOrEmpty(tool.Slug))
        {
            tool.Slug = GenerateSlug(tool.Name);
        }

        // Ensure slug uniqueness (excluding current tool)
        if (await _context.AiTools.AnyAsync(t => t.Slug == tool.Slug && t.Id != id))
        {
            return BadRequest(new { message = "Slug must be unique." });
        }

        _context.Entry(tool).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        await _cache.EvictByTagAsync("tools_list", default);

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> DeleteTool(Guid id)
    {
        // Check admin permissions
        var userEmail = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(userEmail))
        {
            return Unauthorized(new { message = "Email claim missing." });
        }

        var isAdmin = await _context.SystemAdmins.AnyAsync(a => a.Email == userEmail);
        if (!isAdmin)
        {
            return Forbid();
        }

        var tool = await _context.AiTools.FindAsync(id);
        if (tool == null)
        {
            return NotFound();
        }

        _context.AiTools.Remove(tool);
        await _context.SaveChangesAsync();
        await _cache.EvictByTagAsync("tools_list", default);

        return NoContent();
    }

    private static string GenerateSlug(string name)
    {
        return name.ToLower()
            .Replace(" ", "-")
            .Replace(":", "")
            .Replace("/", "")
            .Replace("?", "");
    }
}
