
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using BackendApi.Data;
using BackendApi.Repositories;
using BackendApi.Services;
using DotNetEnv;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

Env.NoClobber().TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

var connectionString =
    Environment.GetEnvironmentVariable("DB_CONNECTION_STRING")
    ?? builder.Configuration.GetConnectionString("DefaultConnection");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Chưa cấu hình chuỗi kết nối SQL Server.");
}

var sqlInfo =
    new Microsoft.Data.SqlClient.SqlConnectionStringBuilder(
        connectionString);

Console.WriteLine("SQL Server: " + sqlInfo.DataSource);
Console.WriteLine("Database: " + sqlInfo.InitialCatalog);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddMemoryCache();

builder.Services.AddScoped(
    typeof(IBaseRepository<>),
    typeof(BaseRepository<>));

builder.Services.AddScoped<IUserRepository, UserRepository>();

builder.Services.AddScoped<IAuthService, AuthService>();

// TM-11: CRUD DANH MỤC SẢN PHẨM
builder.Services.AddScoped<CategoryService>();

var jwtSettings = builder.Configuration.GetSection("JwtSettings");

var secretKey = Encoding.UTF8.GetBytes(
    jwtSettings["SecretKey"]
    ?? "TechStore2026_SuperSecretKey_JwtAuth_Minimum32Chars!");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme =
        JwtBearerDefaults.AuthenticationScheme;

    options.DefaultChallengeScheme =
        JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],

        IssuerSigningKey =
            new SymmetricSecurityKey(secretKey),

        ClockSkew = TimeSpan.Zero
    };

    // Chặn token đã đăng xuất
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = context =>
        {
            var jti = context.Principal?
                .FindFirst(JwtRegisteredClaimNames.Jti)?
                .Value;

            var cache = context.HttpContext.RequestServices
                .GetRequiredService<IMemoryCache>();

            if (!string.IsNullOrEmpty(jti)
                && cache.TryGetValue(
                    $"revoked_token_{jti}", out _))
            {
                context.Fail(
                    "Phiên đăng nhập đã kết thúc. Vui lòng đăng nhập lại.");
            }

            return Task.CompletedTask;
        }
    };
});

builder.Services.AddAuthorization();

builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer",
        new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description =
                "Nhập JWT token nhận được từ API /api/auth/login"
        });

    c.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference(
                "Bearer", document)] = []
        });
});

var app = builder.Build();

// Swagger chỉ bật trong Development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider
        .GetRequiredService<AppDbContext>();

    if (args.Contains("--seed"))
    {
        await DbSeeder.SeedAsync(dbContext);

        Console.WriteLine("Seed du lieu mau thanh cong!");
        return;
    }

    // Giữ hành vi khởi tạo dữ liệu của project hiện tại.
    await DbSeeder.SeedAsync(dbContext);
}

app.Run();
