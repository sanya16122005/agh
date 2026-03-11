using System;

namespace Backend.Models
{
    public class Client
    {
        public Guid Id { get; set; }
        public Guid? UserId { get; set; }
        public string ClientType { get; set; } // Individual, Legal

        // Физлицо
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string FullName => ClientType == "Individual" ? $"{FirstName} {LastName}" : CompanyName;
        public DateTime? DateOfBirth { get; set; }
        public string Gender { get; set; }
        public string PhotoUrl { get; set; }

        // Юрлицо
        public string CompanyName { get; set; }
        public string LegalAddress { get; set; }
        public string OwnershipForm { get; set; }
        public string DirectorFullName { get; set; }
        public string AccountantFullName { get; set; }

        // Общие
        public string PhoneNumber { get; set; }
        public string Email { get; set; }
        public bool IsDebtor { get; set; } = false;
        public string Status { get; set; } = "Active";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public ClientAddress Address { get; set; }
        public ICollection<Account> Accounts { get; set; }
    }

    public class ClientAddress
    {
        public Guid Id { get; set; }
        public Guid ClientId { get; set; }
        public string Country { get; set; }
        public string City { get; set; }
        public string Street { get; set; }
        public string Building { get; set; }
        public string Apartment { get; set; }
        public string PostalCode { get; set; }
        public Client Client { get; set; }
    }
}
