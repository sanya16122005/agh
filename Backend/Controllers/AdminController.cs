using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/admin")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _db;
        public AdminController(AppDbContext db) => _db = db;

        // GET /api/admin/users
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers(
            [FromQuery] string? role,
            [FromQuery] string? status,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var query = _db.Users.AsQueryable();
            if (role != null) query = query.Where(u => u.Role == role);
            if (status == "Active") query = query.Where(u => u.IsActive);
            if (status == "Blocked") query = query.Where(u => !u.IsActive);

            var total = await query.CountAsync();
            var data = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

            return Ok(new
            {
                data = data.Select(u => new
                {
                    id = u.Id,
                    fullName = u.FullName,
                    email = u.Email,
                    role = u.Role,
                    status = u.IsActive ? "Active" : "Blocked",
                    createdAt = u.CreatedAt
                }),
                meta = new { total, page, pageSize, totalPages = (int)Math.Ceiling(total / (double)pageSize) }
            });
        }

        // POST /api/admin/users
        [HttpPost("users")]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest req)
        {
            if (await _db.Users.AnyAsync(u => u.Email == req.Email))
                return BadRequest(new { errors = new { email = new[] { "Email already exists" } } });

            var user = new User
            {
                Id = Guid.NewGuid(),
                Email = req.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
                FirstName = req.FirstName,
                LastName = req.LastName,
                PhoneNumber = req.PhoneNumber,
                DateOfBirth = req.DateOfBirth,
                Role = req.Role,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                userId = user.Id,
                email = user.Email,
                fullName = user.FullName,
                role = user.Role,
                status = "Active",
                createdAt = user.CreatedAt,
                message = "User created successfully"
            });
        }

        // PATCH /api/admin/users/{id}/role
        [HttpPatch("users/{id}/role")]
        public async Task<IActionResult> ChangeRole(Guid id, [FromBody] ChangeRoleRequest req)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound(new { detail = "User not found" });

            var previousRole = user.Role;
            user.Role = req.NewRole;
            user.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(new
            {
                userId = user.Id,
                fullName = user.FullName,
                email = user.Email,
                previousRole,
                newRole = user.Role,
                updatedAt = user.UpdatedAt,
                message = "User role updated successfully"
            });
        }

        // PATCH /api/admin/users/{id}/status
        [HttpPatch("users/{id}/status")]
        public async Task<IActionResult> ChangeStatus(Guid id, [FromBody] ChangeStatusRequest req)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound(new { detail = "User not found" });

            user.IsActive = req.Action == "Unblock";
            user.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(new
            {
                userId = user.Id,
                fullName = user.FullName,
                status = user.IsActive ? "Active" : "Blocked",
                updatedAt = user.UpdatedAt,
                message = req.Action == "Unblock" ? "User unblocked successfully" : "User blocked successfully"
            });
        }

        // DELETE /api/admin/users/{id}
        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(Guid id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null) return NotFound(new { detail = "User not found" });

            _db.Users.Remove(user);
            await _db.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully", deletedAt = DateTime.UtcNow });
        }

        // GET /api/admin/audit
        [HttpGet("audit")]
        public async Task<IActionResult> GetAudit(
            [FromQuery] string? actionType,
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var query = _db.AuditLogs.AsQueryable();
            if (actionType != null) query = query.Where(a => a.ActionType == actionType);
            if (startDate.HasValue) query = query.Where(a => a.CreatedAt >= startDate);
            if (endDate.HasValue) query = query.Where(a => a.CreatedAt <= endDate);

            var total = await query.CountAsync();
            var data = await query
                .OrderByDescending(a => a.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new
            {
                data,
                meta = new { total, page, pageSize, totalPages = (int)Math.Ceiling(total / (double)pageSize) }
            });
        }

        // GET /api/admin/analytics
        [HttpGet("analytics")]
        public async Task<IActionResult> GetAnalytics([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            var query = _db.Transactions.AsQueryable();
            if (startDate.HasValue) query = query.Where(t => t.CreatedAt >= startDate);
            if (endDate.HasValue) query = query.Where(t => t.CreatedAt <= endDate);

            var transactions = await query.ToListAsync();

            return Ok(new
            {
                operationsStats = new
                {
                    totalDeposits = transactions.Where(t => t.Type == "Deposit").Sum(t => t.Amount),
                    totalWithdrawals = transactions.Where(t => t.Type == "Withdrawal").Sum(t => t.Amount),
                    totalTransfers = transactions.Where(t => t.Type == "Transfer").Sum(t => t.Amount),
                    totalFees = transactions.Sum(t => t.Fee),
                    totalTransactionsCount = transactions.Count
                },
                totalClients = await _db.Clients.CountAsync(),
                totalAccounts = await _db.Accounts.CountAsync(),
                totalIndividualClients = await _db.Clients.CountAsync(c => c.ClientType == "Individual"),
                totalLegalClients = await _db.Clients.CountAsync(c => c.ClientType == "Legal")
            });
        }
    }

    public record CreateUserRequest(string Email, string Password, string FirstName,
        string LastName, string PhoneNumber, DateTime? DateOfBirth, string Role);
    public record ChangeRoleRequest(string NewRole);
    public record ChangeStatusRequest(string Action);
}
