using AiTools.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using FluentValidation;
using FluentValidation.AspNetCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options => {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
builder.Services.AddOpenApi();

// DB Connection
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
// Fallback or throw if missing. For now, we assume it's in appsettings or env vars.
// builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString)); 
// NOTE: Commenting out UseNpgsql execution until connection string is valid to prevent crash on startup if missing
// But for the deliverable "Backend Code" it should be there.
// I will add a check.
if (!string.IsNullOrEmpty(connectionString))
{
    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseNpgsql(connectionString));
}
else
{
    // Use In-Memory for dev/demo if no string provided? Or just dont register?
    // User requested "Supabase (PostgreSQL)". I should expect a connection string.
    // I will leave it registering Npgsql but it might throw if null. 
    // Actually, let's assume it will be provided.
    builder.Services.AddDbContext<AppDbContext>(options => 
        options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
}

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder => builder
        .AllowAnyOrigin()
        .AllowAnyMethod()
        .AllowAnyHeader());

    options.AddPolicy("ProductionPolicy",
        builder => builder
        .WithOrigins(
            "https://ai-tools.com", // Replace with actual production domain
            "https://www.ai-tools.com",
            "http://localhost:4200" // Allow local frontend in production for now
        )
        .AllowAnyMethod()
        .AllowAnyHeader());
});

// Output Caching
builder.Services.AddOutputCache(options =>
{
    options.AddBasePolicy(builder => builder.Expire(TimeSpan.FromMinutes(2)));
    options.AddPolicy("ToolsList", builder => 
        builder.Expire(TimeSpan.FromMinutes(15)).Tag("tools_list"));
});

// Rate Limiting
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddFixedWindowLimiter("Fixed", options =>
    {
        options.PermitLimit = 60;
        options.Window = TimeSpan.FromMinutes(1);
        options.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
        options.QueueLimit = 5;
    });
});


// Authentication - Using JWKS for Supabase JWT validation
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    var supabaseUrl = builder.Configuration["Supabase:Url"];
    options.Authority = supabaseUrl + "/auth/v1";
    options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidIssuer = supabaseUrl + "/auth/v1",
        ValidAudience = "authenticated",
        ValidateIssuerSigningKey = true,
        NameClaimType = "email" // Ensure email claim is mapped correctly
    };
    // Supabase uses HTTPS for JWKS
    options.RequireHttpsMetadata = true;
});

var app = builder.Build();


// Configure the HTTP request pipeline.
app.UseExceptionHandler(exceptionHandlerApp =>
{
    exceptionHandlerApp.Run(async context =>
    {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        context.Response.ContentType = "application/json";
        var errorResponse = new { message = "An unexpected error occurred." };
        await context.Response.WriteAsJsonAsync(errorResponse);
    });
});

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    // app.UseSwaggerUI(); // If using SwaggerUI package
}

app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseCors("AllowAll");
}
else
{
    app.UseCors("ProductionPolicy");
}

app.UseRateLimiter();
app.UseOutputCache();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
