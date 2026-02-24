using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AiTools.Api.Core.Entities;

public enum PricingModel
{
    Free,
    Freemium,
    Paid,
    Trial
}

public enum Category
{
    Chat,
    Image,
    Video,
    Coding,
    Productivity,
    Marketing,
    Design,
    Other
}

public class AiTool
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required]
    [MaxLength(200)]
    public required string Name { get; set; }

    [Required]
    [MaxLength(200)]
    // Index handled in FluentAPI/OnModelCreating
    public required string Slug { get; set; }

    [MaxLength(150)]
    public string ShortDescription { get; set; } = string.Empty;

    public string FullReview { get; set; } = string.Empty;

    [Range(1, 5)]
    public int GlobalRating { get; set; }

    [Range(1, 5)]
    public int HebrewSupportRating { get; set; }

    public PricingModel PricingModel { get; set; }

    public Category Category { get; set; }

    public string? UsageGuide { get; set; }

    public string? YouTubeVideoUrl { get; set; }

    public string? AffiliateUrl { get; set; }

    public string? ImageUrl { get; set; }

    public bool IsRecommended { get; set; }

    [Column(TypeName = "decimal(10, 2)")]
    public decimal? Price { get; set; }

    [MaxLength(3)]
    public string? Currency { get; set; } // USD or ILS

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
