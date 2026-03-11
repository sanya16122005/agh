using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/transactions")]
    public class TransactionsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public TransactionsController(AppDbContext db) => _db = db;

        // GET /api/transactions
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] Guid? accountId,
            [FromQuery] string? type,
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var query = _db.Transactions
                .Include(t => t.FromAccount).ThenInclude(a => a.Client)
                .Include(t => t.ToAccount).ThenInclude(a => a.Client)
                .AsQueryable();

            if (accountId.HasValue)
                query = query.Where(t => t.FromAccountId == accountId || t.ToAccountId == accountId);
            if (type != null)
                query = query.Where(t => t.Type == type);
            if (startDate.HasValue)
                query = query.Where(t => t.CreatedAt >= startDate);
            if (endDate.HasValue)
                query = query.Where(t => t.CreatedAt <= endDate);

            var total = await query.CountAsync();
            var data = await query
                .OrderByDescending(t => t.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new
            {
                data,
                meta = new
                {
                    total,
                    page,
                    pageSize,
                    totalPages = (int)Math.Ceiling(total / (double)pageSize),
                    hasNextPage = page * pageSize < total,
                    hasPreviousPage = page > 1
                }
            });
        }

        // POST /api/transactions/transfer
        [HttpPost("transfer")]
        public async Task<IActionResult> Transfer([FromBody] TransferRequest req)
        {
            var fromAccount = await _db.Accounts.Include(a => a.Client).FirstOrDefaultAsync(a => a.Id == req.FromAccountId);
            var toAccount = await _db.Accounts.Include(a => a.Client).FirstOrDefaultAsync(a => a.AccountNumber == req.ToAccountNumber);

            if (fromAccount == null) return NotFound(new { detail = "Source account not found" });
            if (toAccount == null) return NotFound(new { detail = "Destination account not found" });

            if (fromAccount.AvailableBalance < req.Amount)
                return UnprocessableEntity(new
                {
                    title = "Insufficient Funds",
                    status = 422,
                    detail = "Insufficient funds for this transaction",
                    context = new
                    {
                        requestedAmount = req.Amount,
                        availableBalance = fromAccount.AvailableBalance,
                        currency = fromAccount.Currency
                    }
                });

            fromAccount.Balance -= req.Amount;
            fromAccount.AvailableBalance -= req.Amount;
            toAccount.Balance += req.Amount;
            toAccount.AvailableBalance += req.Amount;

            var transaction = new Transaction
            {
                Id = Guid.NewGuid(),
                Reference = $"TXN-{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(10000, 99999)}",
                Type = "Transfer",
                Status = "Completed",
                Amount = req.Amount,
                Currency = req.Currency,
                Description = req.Description,
                FromAccountId = fromAccount.Id,
                ToAccountId = toAccount.Id,
                Fee = 0,
                BalanceAfter = fromAccount.Balance,
                CashierSessionId = req.SessionId,
                CreatedAt = DateTime.UtcNow,
                CompletedAt = DateTime.UtcNow
            };

            _db.Transactions.Add(transaction);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                transactionId = transaction.Reference,
                type = transaction.Type,
                status = transaction.Status,
                amount = transaction.Amount,
                currency = transaction.Currency,
                fromAccount = new { accountNumber = fromAccount.AccountNumber, balanceAfter = fromAccount.Balance },
                toAccount = new { accountNumber = toAccount.AccountNumber, ownerName = toAccount.Client.FullName },
                fee = 0,
                reference = transaction.Reference,
                createdAt = transaction.CreatedAt,
                message = "Transfer completed successfully"
            });
        }
    }

    public record TransferRequest(Guid FromAccountId, string ToAccountNumber, decimal Amount,
        string Currency, string? Description, string? SessionId);
}
