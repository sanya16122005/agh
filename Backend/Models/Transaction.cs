using System;

namespace Backend.Models
{
    public class Transaction
    {
        public Guid Id { get; set; }
        public string Reference { get; set; }
        public string Type { get; set; } // Deposit, Withdrawal, Transfer, Payment
        public string Status { get; set; } = "Pending";
        public decimal Amount { get; set; }
        public string Currency { get; set; }
        public string Description { get; set; }
        public Guid? FromAccountId { get; set; }
        public Guid? ToAccountId { get; set; }
        public decimal Fee { get; set; } = 0;
        public decimal FeePercent { get; set; } = 0;
        public decimal? BalanceAfter { get; set; }
        public string Location { get; set; }
        public string MerchantName { get; set; }
        public string MerchantCategory { get; set; }
        public string CardLastDigits { get; set; }
        public string CashierSessionId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }

        // Navigation
        public Account FromAccount { get; set; }
        public Account ToAccount { get; set; }
        public CashierSession CashierSession { get; set; }
    }

    public class CashierSession
    {
        public string Id { get; set; }
        public Guid CashierUserId { get; set; }
        public string CashierFullName { get; set; }
        public string Status { get; set; } = "Active";
        public DateTime StartedAt { get; set; } = DateTime.UtcNow;
        public DateTime? EndedAt { get; set; }

        // Navigation
        public User CashierUser { get; set; }
        public ICollection<Transaction> Transactions { get; set; }
    }

    public class FraudAlert
    {
        public string Id { get; set; }
        public Guid TransactionId { get; set; }
        public string AnomalyType { get; set; } // HighAmount, HighFrequency, RareGeolocation
        public decimal RiskScore { get; set; }
        public string Status { get; set; } = "PendingReview";
        public string TriggerReason { get; set; }
        public string Decision { get; set; } // Confirmed, Blocked
        public string Comment { get; set; }
        public Guid? ResolvedBy { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public Transaction Transaction { get; set; }
        public User Resolver { get; set; }
    }

    public class AuditLog
    {
        public string Id { get; set; }
        public Guid? UserId { get; set; }
        public string UserFullName { get; set; }
        public string Role { get; set; }
        public string ActionType { get; set; }
        public string TargetObject { get; set; }
        public Guid? TargetObjectId { get; set; }
        public string Result { get; set; }
        public string IpAddress { get; set; }
        public string UserAgent { get; set; }
        public string RequestPayload { get; set; } // JSON строка
        public string Details { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public User User { get; set; }
    }
}
