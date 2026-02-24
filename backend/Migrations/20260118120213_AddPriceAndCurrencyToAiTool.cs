using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AiTools.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddPriceAndCurrencyToAiTool : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AiTools",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Slug = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    ShortDescription = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    FullReview = table.Column<string>(type: "text", nullable: false),
                    GlobalRating = table.Column<int>(type: "integer", nullable: false),
                    HebrewSupportRating = table.Column<int>(type: "integer", nullable: false),
                    PricingModel = table.Column<string>(type: "text", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: false),
                    UsageGuide = table.Column<string>(type: "text", nullable: true),
                    YouTubeVideoUrl = table.Column<string>(type: "text", nullable: true),
                    AffiliateUrl = table.Column<string>(type: "text", nullable: true),
                    ImageUrl = table.Column<string>(type: "text", nullable: true),
                    IsRecommended = table.Column<bool>(type: "boolean", nullable: false),
                    Price = table.Column<decimal>(type: "numeric(10,2)", nullable: true),
                    Currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AiTools", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "SystemAdmins",
                columns: table => new
                {
                    Email = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SystemAdmins", x => x.Email);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AiTools_Slug",
                table: "AiTools",
                column: "Slug",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AiTools");

            migrationBuilder.DropTable(
                name: "SystemAdmins");
        }
    }
}
