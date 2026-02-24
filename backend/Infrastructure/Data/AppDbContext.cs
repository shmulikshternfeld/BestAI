using Microsoft.EntityFrameworkCore;
using AiTools.Api.Core.Entities;

namespace AiTools.Api.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<AiTool> AiTools { get; set; }
    public DbSet<SystemAdmin> SystemAdmins { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AiTool>()
            .HasIndex(t => t.Slug)
            .IsUnique();
            
        modelBuilder.Entity<AiTool>()
            .Property(t => t.PricingModel)
            .HasConversion<string>();
            
        modelBuilder.Entity<AiTool>()
            .Property(t => t.Category)
            .HasConversion<string>();
    }
}
