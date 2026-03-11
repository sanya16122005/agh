using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        // POST /api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req)
        {
            if (await _db.Users.AnyAsync(u => u.Email == req.Email))
                return BadRequest(new { errors = new { email = new[] { "Email already exists" } } });

            if (req.Password != req.ConfirmPassword)
                return BadRequest(new { errors = new { confirmPassword = new[] { "Passwords do not match" } } });

            var user = new User
            {
                Id = Guid.NewGuid(),
                Email = req.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
                FirstName = req.FirstName,
                LastName = req.LastName,
                PhoneNumber = req.PhoneNumber,
                DateOfBirth = req.DateOfBirth,
                Role = "Customer",
                IsActive = true,
                IsVerified = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _db.Users.Add(user);

            // Настройки по умолчанию
            _db.UserSettings.Add(new UserSettings
            {
                Id = Guid.NewGuid(),
                UserId = user.Id
            });

            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                userId = user.Id,
                email = user.Email,
                firstName = user.FirstName,
                lastName = user.LastName,
                role = user.Role,
                message = "Registration successful",
                createdAt = user.CreatedAt
            });
        }

        // POST /api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req)
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == req.Email);

            if (user == null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
                return Unauthorized(new { title = "Unauthorized", status = 401, detail = "Invalid email or password" });

            if (!user.IsActive)
                return Unauthorized(new { title = "Unauthorized", status = 401, detail = "Account is blocked" });

            // Обновить время входа
            user.LastLoginAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            var token = GenerateJwtToken(user);
            var refreshToken = Guid.NewGuid();

            // Сохранить refresh token
            _db.RefreshTokens.Add(new RefreshToken
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                Token = refreshToken,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            });
            await _db.SaveChangesAsync();

            return Ok(new
            {
                token,
                refreshToken,
                expiresIn = 3600,
                tokenType = "Bearer",
                user = new
                {
                    id = user.Id,
                    email = user.Email,
                    firstName = user.FirstName,
                    lastName = user.LastName,
                    fullName = user.FullName,
                    phoneNumber = user.PhoneNumber,
                    role = user.Role,
                    isActive = user.IsActive,
                    isVerified = user.IsVerified,
                    createdAt = user.CreatedAt,
                    lastLoginAt = user.LastLoginAt
                }
            });
        }

        // POST /api/auth/logout
        [HttpPost("logout")]
        public async Task<IActionResult> Logout([FromBody] LogoutRequest req)
        {
            var token = await _db.RefreshTokens.FirstOrDefaultAsync(t => t.Token == req.RefreshToken);
            if (token != null)
            {
                token.IsRevoked = true;
                await _db.SaveChangesAsync();
            }
            return Ok(new { message = "Logged out successfully" });
        }

        // POST /api/auth/refresh
        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh([FromBody] RefreshRequest req)
        {
            var token = await _db.RefreshTokens
                .Include(t => t.User)
                .FirstOrDefaultAsync(t => t.Token == req.RefreshToken && !t.IsRevoked);

            if (token == null || token.ExpiresAt < DateTime.UtcNow)
                return Unauthorized(new { detail = "Refresh token is invalid or expired" });

            token.IsRevoked = true;
            var newRefreshToken = Guid.NewGuid();
            _db.RefreshTokens.Add(new RefreshToken
            {
                Id = Guid.NewGuid(),
                UserId = token.UserId,
                Token = newRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            });
            await _db.SaveChangesAsync();

            var newJwt = GenerateJwtToken(token.User);
            return Ok(new
            {
                token = newJwt,
                refreshToken = newRefreshToken,
                expiresIn = 3600,
                tokenType = "Bearer"
            });
        }

        private string GenerateJwtToken(User user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                _config["Jwt:Key"] ?? "super_secret_key_minimum_32_chars!!"));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim("firstName", user.FirstName),
                new Claim("lastName", user.LastName)
            };

            var token = new JwtSecurityToken(
                issuer: "AfinaApp",
                audience: "AfinaClient",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public record RegisterRequest(string Email, string Password, string ConfirmPassword,
        string FirstName, string LastName, string PhoneNumber, DateTime? DateOfBirth);
    public record LoginRequest(string Email, string Password);
    public record LogoutRequest(Guid RefreshToken);
    public record RefreshRequest(Guid RefreshToken);
}
