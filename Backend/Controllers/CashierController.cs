using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Models;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/cashier")]
    public class CashierController : ControllerBase
    {
        private readonly AppDbContext _db;
        public CashierController(AppDbContext db) => _db = db;

        // ========== СЕАНСЫ ==========

        // POST /api/cashier/sessions
        [HttpPost("sessions")]
        public async Task<IActionResult> StartSession([FromBody] StartSessionRequest req)
        {
            var session = new CashierSession
            {
                Id = $"sess-{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}",
                CashierUserId = req.CashierUserId,
                CashierFullName = req.CashierFullName,
                Status = "Active",
                StartedAt = DateTime.UtcNow
            };

            _db.CashierSessions.Add(session);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                sessionId = session.Id,
                cashierFullName = session.CashierFullName,
                startedAt = session.StartedAt,
                status = session.Status,
                message = "Session started successfully"
            });
        }

        // POST /api/cashier/sessions/{id}/end
        [HttpPost("sessions/{id}/end")]
        public async Task<IActionResult> EndSession(string id)
        {
            var session = await _db.CashierSessions.FindAsync(id);
            if (session == null) return NotFound(new { detail = "Session not found" });

            session.Status = "Closed";
            session.EndedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            // Статистика сеанса
            var transactions = await _db.Transactions
                .Where(t => t.CashierSessionId == id)
                .ToListAsync();

            return Ok(new
            {
                sessionId = session.Id,
                cashierFullName = session.CashierFullName,
                startedAt = session.StartedAt,
                endedAt = session.EndedAt,
                status = session.Status,
                finalStatistics = new
                {
                    totalDeposits = transactions.Where(t => t.Type == "Deposit").Sum(t => t.Amount),
                    totalWithdrawals = transactions.Where(t => t.Type == "Withdrawal").Sum(t => t.Amount),
                    totalTransfers = transactions.Where(t => t.Type == "Transfer").Sum(t => t.Amount),
                    totalFees = transactions.Sum(t => t.Fee),
                    transactionsCount = transactions.Count
                },
                message = "Session ended successfully"
            });
        }

        // ========== ОПЕРАЦИИ С ДЕНЬГАМИ ==========

        // POST /api/cashier/transactions/deposit
        [HttpPost("transactions/deposit")]
        public async Task<IActionResult> Deposit([FromBody] DepositRequest req)
        {
            var account = await _db.Accounts.Include(a => a.Client).FirstOrDefaultAsync(a => a.Id == req.AccountId);
            if (account == null) return NotFound(new { detail = "Account not found" });

            account.Balance += req.Amount;
            account.AvailableBalance += req.Amount;
            account.LastTransactionAt = DateTime.UtcNow;

            var transaction = new Transaction
            {
                Id = Guid.NewGuid(),
                Reference = $"TXN-{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(10000, 99999)}",
                Type = "Deposit",
                Status = "Completed",
                Amount = req.Amount,
                Currency = req.Currency,
                Description = req.Description,
                ToAccountId = account.Id,
                Fee = 0,
                BalanceAfter = account.Balance,
                CashierSessionId = req.SessionId,
                CreatedAt = DateTime.UtcNow,
                CompletedAt = DateTime.UtcNow
            };

            _db.Transactions.Add(transaction);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                transactionId = transaction.Reference,
                type = "Deposit",
                status = "Completed",
                amount = req.Amount,
                currency = req.Currency,
                account = new
                {
                    accountNumber = account.AccountNumber,
                    accountType = account.AccountType,
                    subType = account.SubType,
                    ownerFullName = account.Client.FullName
                },
                balanceAfter = account.Balance,
                fee = 0,
                reference = transaction.Reference,
                createdAt = transaction.CreatedAt,
                message = "Deposit completed successfully"
            });
        }

        // POST /api/cashier/transactions/withdraw
        [HttpPost("transactions/withdraw")]
        public async Task<IActionResult> Withdraw([FromBody] WithdrawRequest req)
        {
            var account = await _db.Accounts.Include(a => a.Client).FirstOrDefaultAsync(a => a.Id == req.AccountId);
            if (account == null) return NotFound(new { detail = "Account not found" });

            // Расчёт комиссии
            decimal feePercent = 0;
            string feeReason = "";

            if (account.AccountType == "Savings")
            {
                feePercent = 2.5m;
                feeReason = "Savings account withdrawal (not first)";
            }
            else if (account.AccountType == "Checking" && account.SubType == "Credit" && account.Balance <= 0)
            {
                feePercent = 0.2m;
                feeReason = "Credit account withdrawal with negative balance";
            }

            var feeAmount = req.Amount * (feePercent / 100);
            var totalDeduct = req.Amount + feeAmount;

            account.Balance -= totalDeduct;
            account.AvailableBalance -= totalDeduct;
            account.LastTransactionAt = DateTime.UtcNow;

            var transaction = new Transaction
            {
                Id = Guid.NewGuid(),
                Reference = $"TXN-{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(10000, 99999)}",
                Type = "Withdrawal",
                Status = "Completed",
                Amount = req.Amount,
                Currency = req.Currency,
                Description = req.Description,
                FromAccountId = account.Id,
                Fee = feeAmount,
                FeePercent = feePercent,
                BalanceAfter = account.Balance,
                CashierSessionId = req.SessionId,
                CreatedAt = DateTime.UtcNow,
                CompletedAt = DateTime.UtcNow
            };

            _db.Transactions.Add(transaction);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                transactionId = transaction.Reference,
                type = "Withdrawal",
                status = "Completed",
                amount = req.Amount,
                currency = req.Currency,
                account = new
                {
                    accountNumber = account.AccountNumber,
                    accountType = account.AccountType,
                    subType = account.SubType,
                    ownerFullName = account.Client.FullName
                },
                feeDetails = new { feePercent, feeAmount, feeReason },
                amountToIssue = req.Amount - feeAmount,
                balanceAfter = account.Balance,
                reference = transaction.Reference,
                createdAt = transaction.CreatedAt,
                message = "Withdrawal completed successfully"
            });
        }

        // ========== КЛИЕНТЫ ==========

        // GET /api/cashier/clients
        [HttpGet("clients")]
        public async Task<IActionResult> GetClients(
            [FromQuery] string? search,
            [FromQuery] string? type,
            [FromQuery] bool? isDebtor,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var query = _db.Clients.AsQueryable();

            if (search != null)
                query = query.Where(c => c.FirstName.Contains(search) || c.LastName.Contains(search) || c.CompanyName.Contains(search));
            if (type != null)
                query = query.Where(c => c.ClientType == type);
            if (isDebtor.HasValue)
                query = query.Where(c => c.IsDebtor == isDebtor);

            var total = await query.CountAsync();
            var data = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

            return Ok(new
            {
                data = data.Select(c => new
                {
                    id = c.Id,
                    clientType = c.ClientType,
                    fullName = c.FullName,
                    phoneNumber = c.PhoneNumber,
                    status = c.Status,
                    isDebtor = c.IsDebtor
                }),
                meta = new { total, page, pageSize, totalPages = (int)Math.Ceiling(total / (double)pageSize) }
            });
        }

        // GET /api/cashier/clients/{id}
        [HttpGet("clients/{id}")]
        public async Task<IActionResult> GetClient(Guid id)
        {
            var client = await _db.Clients
                .Include(c => c.Address)
                .Include(c => c.Accounts)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (client == null) return NotFound(new { detail = "Client not found" });
            return Ok(client);
        }

        // POST /api/cashier/clients
        [HttpPost("clients")]
        public async Task<IActionResult> CreateClient([FromBody] CreateClientRequest req)
        {
            var client = new Client
            {
                Id = Guid.NewGuid(),
                ClientType = req.ClientType,
                FirstName = req.FirstName,
                LastName = req.LastName,
                DateOfBirth = req.DateOfBirth,
                Gender = req.Gender,
                CompanyName = req.CompanyName,
                LegalAddress = req.LegalAddress,
                OwnershipForm = req.OwnershipForm,
                DirectorFullName = req.DirectorFullName,
                AccountantFullName = req.AccountantFullName,
                PhoneNumber = req.PhoneNumber,
                Email = req.Email,
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _db.Clients.Add(client);
            await _db.SaveChangesAsync();

            return StatusCode(201, new
            {
                id = client.Id,
                clientType = client.ClientType,
                fullName = client.FullName,
                phoneNumber = client.PhoneNumber,
                status = client.Status,
                createdAt = client.CreatedAt,
                message = "Client registered successfully"
            });
        }

        // PUT /api/cashier/clients/{id}
        [HttpPut("clients/{id}")]
        public async Task<IActionResult> UpdateClient(Guid id, [FromBody] UpdateClientRequest req)
        {
            var client = await _db.Clients.FindAsync(id);
            if (client == null) return NotFound(new { detail = "Client not found" });

            if (req.FirstName != null) client.FirstName = req.FirstName;
            if (req.LastName != null) client.LastName = req.LastName;
            if (req.PhoneNumber != null) client.PhoneNumber = req.PhoneNumber;
            client.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            return Ok(new
            {
                id = client.Id,
                fullName = client.FullName,
                updatedAt = client.UpdatedAt,
                message = "Client updated successfully"
            });
        }

        // DELETE /api/cashier/clients/{id}
        [HttpDelete("clients/{id}")]
        public async Task<IActionResult> DeleteClient(Guid id)
        {
            var client = await _db.Clients.Include(c => c.Accounts).FirstOrDefaultAsync(c => c.Id == id);
            if (client == null) return NotFound(new { detail = "Client not found" });

            var activeAccounts = client.Accounts.Count(a => a.Status == "Active");
            if (activeAccounts > 0)
                return Conflict(new
                {
                    title = "Conflict",
                    status = 409,
                    detail = "Cannot delete client with active accounts",
                    context = new { activeAccountsCount = activeAccounts }
                });

            _db.Clients.Remove(client);
            await _db.SaveChangesAsync();

            return Ok(new { message = "Client deleted successfully", deletedAt = DateTime.UtcNow });
        }
    }

    public record StartSessionRequest(Guid CashierUserId, string CashierFullName);
    public record DepositRequest(Guid AccountId, decimal Amount, string Currency, string? Description, string? SessionId);
    public record WithdrawRequest(Guid AccountId, decimal Amount, string Currency, string? Description, string? SessionId);
    public record CreateClientRequest(string ClientType, string? FirstName, string? LastName,
        DateTime? DateOfBirth, string? Gender, string? CompanyName, string? LegalAddress,
        string? OwnershipForm, string? DirectorFullName, string? AccountantFullName,
        string PhoneNumber, string Email);
    public record UpdateClientRequest(string? FirstName, string? LastName, string? PhoneNumber);
}
