using System;

namespace Backend.Models
{
    public class Account
    {
        public Guid Id { get; set; }
        public Guid ClientId { get; set; }
        public string AccountNumber { get; set; }
        public string AccountType { get; set; } // Checking, Savings
        public string SubType { get; set; }     // Debit, Credit, null
        public string Currency { get; set; }    // RUB, USD, EUR
        public decimal Balance { get; set; } = 0;
        public decimal AvailableBalance { get; set; } = 0;
        public decimal HoldAmount { get; set; } = 0;
        public string Status { get; set; } = "Active";
        public string Iban { get; set; }
        public string Bic { get; set; }
        public decimal InterestRate { get; set; } = 0;
        public string Purpose { get; set; }
        public DateTime OpenedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ClosedAt { get; set; }
        public DateTime? LastTransactionAt { get; set; }

        // Navigation
        public Client Client { get; set; }
        public ICollection<Card> Cards { get; set; }
        public ICollection<Transaction> OutgoingTransactions { get; set; }
        public ICollection<Transaction> IncomingTransactions { get; set; }
    }

    public class Card
    {
        public Guid Id { get; set; }
        public Guid AccountId { get; set; }
        public string CardNumberMasked { get; set; }
        public string CardType { get; set; }
        public string PaymentSystem { get; set; }
        public string Status { get; set; } = "Active";
        public DateTime ExpiryDate { get; set; }
        public bool IsVirtual { get; set; } = false;
        public decimal DailyLimit { get; set; }
        public decimal MonthlyLimit { get; set; }
        public decimal SpentToday { get; set; } = 0;
        public decimal SpentThisMonth { get; set; } = 0;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public Account Account { get; set; }
    }
}
