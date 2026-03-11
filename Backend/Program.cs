using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddControllers();

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"));
    options.ConfigureWarnings(w => w.Ignore(RelationalEventId.PendingModelChangesWarning));
});

var app = builder.Build();

// Применить миграции при старте (создать таблицы). Повторы — пока Postgres не примет подключение.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    for (var i = 0; i < 10; i++)
    {
        try
        {
            db.Database.Migrate();

            // Гарантируем наличие тестовых пользователей (создаём, если их ещё нет)
            var now = DateTime.UtcNow;

            var testUsers = new[]
            {
                new
                {
                    Id = Guid.Parse("123e4567-e89b-12d3-a456-426614174000"),
                    Email = "ivan.petrov@example.com",
                    Password = "MySecurePass123!",
                    FirstName = "Иван",
                    LastName = "Петров",
                    Phone = "+79001234567",
                    Role = "Customer"
                },
                new
                {
                    Id = Guid.Parse("bbbe4567-e89b-12d3-a456-426614174002"),
                    Email = "cashier@afina.ru",
                    Password = "CashierSecurePass123!",
                    FirstName = "Мария",
                    LastName = "Кассирова",
                    Phone = "+79002223344",
                    Role = "Cashier"
                },
                new
                {
                    Id = Guid.Parse("aaae4567-e89b-12d3-a456-426614174001"),
                    Email = "admin@afina.ru",
                    Password = "AdminSecurePass123!",
                    FirstName = "Алексей",
                    LastName = "Администратов",
                    Phone = "+79001112233",
                    Role = "Admin"
                }
            };

            foreach (var t in testUsers)
            {
                var user = db.Users.FirstOrDefault(u => u.Email == t.Email);
                if (user == null)
                {
                    user = new User
                    {
                        Id = t.Id,
                        Email = t.Email,
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(t.Password),
                        FirstName = t.FirstName,
                        LastName = t.LastName,
                        PhoneNumber = t.Phone,
                        Role = t.Role,
                        IsActive = true,
                        IsVerified = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    };
                    db.Users.Add(user);
                }

                if (!db.UserSettings.Any(s => s.UserId == user.Id))
                {
                    db.UserSettings.Add(new UserSettings
                    {
                        Id = Guid.NewGuid(),
                        UserId = user.Id
                    });
                }
            }

            db.SaveChanges();

            break;
        }
        catch (Npgsql.NpgsqlException ex) when (i < 9)
        {
            var isConnection = ex.Message?.Contains("Connection refused", StringComparison.OrdinalIgnoreCase) == true
                || ex.InnerException?.Message?.Contains("Connection refused", StringComparison.OrdinalIgnoreCase) == true;
            if (!isConnection) throw;
            Thread.Sleep(2000);
        }
    }
}

app.UseCors("AllowFrontend");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.MapControllers();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
