using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/accounts")]
    public class AccountsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public AccountsController(AppDbContext db) => _db = db;

        // GET /api/accounts
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? type, [FromQuery] string? currency, [FromQuery] string? status)
        {
            var query = _db.Accounts.Include(a => a.Client).AsQueryable();
            if (type != null) query = query.Where(a => a.AccountType == type);
            if (currency != null) query = query.Where(a => a.Currency == currency);
            if (status != null) query = query.Where(a => a.Status == status);

            var accounts = await query.ToListAsync();
            return Ok(new { data = accounts, meta = new { total = accounts.Count } });
        }

        // GET /api/accounts/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var account = await _db.Accounts
                .Include(a => a.Client)
                .Include(a => a.Cards)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (account == null) return NotFound(new { detail = "Account not found" });
            return Ok(account);
        }

        // GET /api/accounts/lookup?accountNumber=...
        [HttpGet("lookup")]
        public async Task<IActionResult> Lookup([FromQuery] string accountNumber)
        {
            var account = await _db.Accounts
                .Include(a => a.Client)
                .FirstOrDefaultAsync(a => a.AccountNumber == accountNumber);

            if (account == null)
                return NotFound(new { detail = $"Account with number '{accountNumber}' not found", exists = false });

            return Ok(new
            {
                accountNumber = account.AccountNumber,
                ownerName = account.Client.FullName,
                currency = account.Currency,
                status = account.Status,
                exists = true
            });
        }

        // POST /api/accounts
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAccountRequest req)
        {
            var client = await _db.Clients.FindAsync(req.ClientId);
            if (client == null) return NotFound(new { detail = "Client not found" });

            var account = new Account
            {
                Id = Guid.NewGuid(),
                ClientId = req.ClientId,
                AccountNumber = GenerateAccountNumber(req.AccountType),
                AccountType = req.AccountType,
                SubType = req.SubType,
                Currency = req.Currency,
                Balance = req.InitialDeposit,
                AvailableBalance = req.InitialDeposit,
                HoldAmount = 0,
                Status = "Active",
                InterestRate = req.AccountType == "Savings" ? 7.0m : 0.0m,
                Purpose = req.Purpose,
                OpenedAt = DateTime.UtcNow
            };

            _db.Accounts.Add(account);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                id = account.Id,
                accountNumber = account.AccountNumber,
                accountType = account.AccountType,
                subType = account.SubType,
                currency = account.Currency,
                balance = account.Balance,
                status = account.Status,
                openedAt = account.OpenedAt,
                interestRate = account.InterestRate,
                purpose = account.Purpose,
                message = "Account created successfully"
            });
        }

        // DELETE /api/accounts/{id} (закрыть счёт)
        [HttpDelete("{id}")]
        public async Task<IActionResult> Close(Guid id, [FromBody] CloseAccountRequest req)
        {
            var account = await _db.Accounts.FindAsync(id);
            if (account == null) return NotFound(new { detail = "Account not found" });

            if (account.Balance != 0)
                return UnprocessableEntity(new
                {
                    title = "Cannot Close Account",
                    status = 422,
                    detail = "Cannot close account with non-zero balance",
                    context = new { accountNumber = account.AccountNumber, currentBalance = account.Balance, currency = account.Currency }
                });

            account.Status = "Closed";
            account.ClosedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(new
            {
                accountId = account.Id,
                accountNumber = account.AccountNumber,
                status = "Closed",
                closedAt = account.ClosedAt,
                message = "Account closed successfully"
            });
        }

        private string GenerateAccountNumber(string accountType)
        {
            var prefix = accountType == "Savings" ? "102" : "101";
            return $"{prefix}-{new Random().NextInt64(1000000000, 9999999999):D10}";
        }
    }

    public record CreateAccountRequest(Guid ClientId, string AccountType, string? SubType,
        string Currency, decimal InitialDeposit, string? Purpose);
    public record CloseAccountRequest(string ConfirmAccountNumber);
}
