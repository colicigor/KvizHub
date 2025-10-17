using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using KvizHub.Api.Data;
using KvizHub.Api.Auth;
using KvizHub.Api.Services;
using KvizHub.Api.Repositories;
using KvizHub.Api.Mappings;
using KvizHub.Api.Domain;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();

// Configure Entity Framework
var connectionString = Path.Combine(builder.Environment.ContentRootPath, "data", "kvizhub.db");
builder.Services.AddDbContext<KvizHubDbContext>(options =>
    options.UseSqlite($"Data Source={connectionString}"));

// Configure JWT
var jwtOptions = builder.Configuration.GetSection("Jwt").Get<JwtOptions>()!;
builder.Services.AddSingleton(jwtOptions);
builder.Services.AddScoped<IJwtService, JwtService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Secret)),
            ValidateIssuer = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidateAudience = true,
            ValidAudience = jwtOptions.Audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// Add AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile));

// Add repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IQuizRepository, QuizRepository>();
builder.Services.AddScoped<IAttemptRepository, AttemptRepository>();

// Add services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IQuizService, QuizService>();
builder.Services.AddScoped<ILeaderboardService, LeaderboardService>();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176", "https://localhost:5001")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Add health check endpoint
app.MapGet("/api/health", () => new { status = "healthy", timestamp = DateTime.UtcNow });

// Ensure database is created and seeded
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<KvizHubDbContext>();
    var dataDir = Path.Combine(app.Environment.ContentRootPath, "data");
    Directory.CreateDirectory(dataDir);
    
    await context.Database.EnsureCreatedAsync();
    await SeedDataAsync(context);
}

app.Run();

static async Task SeedDataAsync(KvizHubDbContext context)
{
    if (await context.Users.AnyAsync())
        return; // Already seeded

    // Create admin user
    var adminUser = new User
    {
        Username = "admin",
        Email = "admin@kvizhub.com",
        PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
        Role = UserRole.Admin,
        CreatedAt = DateTime.UtcNow
    };
    context.Users.Add(adminUser);

    // Create categories
    var programmingCategory = new Category { Name = "Programiranje" };
    var historyCategory = new Category { Name = "Istorija" };
    context.Categories.AddRange(programmingCategory, historyCategory);

    await context.SaveChangesAsync();

    // Create quizzes
    var jsQuiz = new Quiz
    {
        Title = "JS Basics",
        Description = "Osnovni koncepti JavaScript-a",
        CategoryId = programmingCategory.Id,
        Difficulty = Difficulty.Easy,
        TimeLimitSeconds = 120,
        CreatedByUserId = adminUser.Id,
        CreatedAt = DateTime.UtcNow
    };

    var historyQuiz = new Quiz
    {
        Title = "History Intro",
        Description = "Uvod u istoriju",
        CategoryId = historyCategory.Id,
        Difficulty = Difficulty.Medium,
        TimeLimitSeconds = 150,
        CreatedByUserId = adminUser.Id,
        CreatedAt = DateTime.UtcNow
    };

    context.Quizzes.AddRange(jsQuiz, historyQuiz);
    await context.SaveChangesAsync();

    // Create questions for JS quiz
    var jsQ1 = new Question
    {
        QuizId = jsQuiz.Id,
        Type = QuestionType.Single,
        Text = "Koji je osnovni tip podatka u JavaScript-u?"
    };
    var jsQ2 = new Question
    {
        QuizId = jsQuiz.Id,
        Type = QuestionType.Multiple,
        Text = "Koje su validne metode za kreiranje objekta u JavaScript-u?"
    };
    var jsQ3 = new Question
    {
        QuizId = jsQuiz.Id,
        Type = QuestionType.TrueFalse,
        Text = "JavaScript je case-sensitive jezik."
    };
    var jsQ4 = new Question
    {
        QuizId = jsQuiz.Id,
        Type = QuestionType.FillIn,
        Text = "Kompletiraj: var x = ___;"
    };

    context.Questions.AddRange(jsQ1, jsQ2, jsQ3, jsQ4);
    await context.SaveChangesAsync();

    // Create options for JS questions
    var jsQ1Options = new[]
    {
        new Option { QuestionId = jsQ1.Id, Text = "string", IsCorrect = true },
        new Option { QuestionId = jsQ1.Id, Text = "number", IsCorrect = false },
        new Option { QuestionId = jsQ1.Id, Text = "boolean", IsCorrect = false },
        new Option { QuestionId = jsQ1.Id, Text = "object", IsCorrect = false }
    };

    var jsQ2Options = new[]
    {
        new Option { QuestionId = jsQ2.Id, Text = "var obj = {}", IsCorrect = true },
        new Option { QuestionId = jsQ2.Id, Text = "var obj = new Object()", IsCorrect = true },
        new Option { QuestionId = jsQ2.Id, Text = "var obj = Object.create()", IsCorrect = false },
        new Option { QuestionId = jsQ2.Id, Text = "var obj = []", IsCorrect = false }
    };

    var jsQ3Options = new[]
    {
        new Option { QuestionId = jsQ3.Id, Text = "Tačno", IsCorrect = true },
        new Option { QuestionId = jsQ3.Id, Text = "Netačno", IsCorrect = false }
    };

    var jsQ4Options = new[]
    {
        new Option { QuestionId = jsQ4.Id, Text = "5", IsCorrect = true }
    };

    context.Options.AddRange(jsQ1Options.Concat(jsQ2Options).Concat(jsQ3Options).Concat(jsQ4Options));
    await context.SaveChangesAsync();

    // Create questions for History quiz
    var histQ1 = new Question
    {
        QuizId = historyQuiz.Id,
        Type = QuestionType.Single,
        Text = "Koja je bila prva dinastija u Kini?"
    };
    var histQ2 = new Question
    {
        QuizId = historyQuiz.Id,
        Type = QuestionType.Multiple,
        Text = "Koje su bile glavne civilizacije u Mezopotamiji?"
    };
    var histQ3 = new Question
    {
        QuizId = historyQuiz.Id,
        Type = QuestionType.TrueFalse,
        Text = "Rimsko carstvo je palo 476. godine."
    };
    var histQ4 = new Question
    {
        QuizId = historyQuiz.Id,
        Type = QuestionType.FillIn,
        Text = "Kompletiraj: Aleksandar Veliki je osnovao grad ___."
    };

    context.Questions.AddRange(histQ1, histQ2, histQ3, histQ4);
    await context.SaveChangesAsync();

    // Create options for History questions
    var histQ1Options = new[]
    {
        new Option { QuestionId = histQ1.Id, Text = "Xia", IsCorrect = true },
        new Option { QuestionId = histQ1.Id, Text = "Shang", IsCorrect = false },
        new Option { QuestionId = histQ1.Id, Text = "Zhou", IsCorrect = false },
        new Option { QuestionId = histQ1.Id, Text = "Qin", IsCorrect = false }
    };

    var histQ2Options = new[]
    {
        new Option { QuestionId = histQ2.Id, Text = "Sumer", IsCorrect = true },
        new Option { QuestionId = histQ2.Id, Text = "Akkad", IsCorrect = true },
        new Option { QuestionId = histQ2.Id, Text = "Babylon", IsCorrect = true },
        new Option { QuestionId = histQ2.Id, Text = "Assyria", IsCorrect = false }
    };

    var histQ3Options = new[]
    {
        new Option { QuestionId = histQ3.Id, Text = "Tačno", IsCorrect = true },
        new Option { QuestionId = histQ3.Id, Text = "Netačno", IsCorrect = false }
    };

    var histQ4Options = new[]
    {
        new Option { QuestionId = histQ4.Id, Text = "Aleksandrija", IsCorrect = true }
    };

    context.Options.AddRange(histQ1Options.Concat(histQ2Options).Concat(histQ3Options).Concat(histQ4Options));
    await context.SaveChangesAsync();
}
// Debug output removed for production
