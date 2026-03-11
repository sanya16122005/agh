using Microsoft.EntityFrameworkCore;
using Backend.Models;

namespace Backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<UserAddress> UserAddresses { get; set; }
        public DbSet<UserSettings> UserSettings { get; set; }
        public DbSet<LoginHistory> LoginHistories { get; set; }
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<Client> Clients { get; set; }
        public DbSet<ClientAddress> ClientAddresses { get; set; }
        public DbSet<Account> Accounts { get; set; }
        public DbSet<Card> Cards { get; set; }
        public DbSet<Transaction> Transactions { get; set; }
        public DbSet<CashierSession> CashierSessions { get; set; }
        public DbSet<FraudAlert> FraudAlerts { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Таблицы — lowercase. Колонки в БД в PascalCase ("Id", "Email") — задаём явно, чтобы в SQL шли кавычки.
            modelBuilder.Entity<User>(e =>
            {
                e.ToTable("users");
                e.Property(x => x.Id).HasColumnName("Id");
                e.Property(x => x.Email).HasColumnName("Email");
                e.Property(x => x.PasswordHash).HasColumnName("PasswordHash");
                e.Property(x => x.FirstName).HasColumnName("FirstName");
                e.Property(x => x.LastName).HasColumnName("LastName");
                e.Property(x => x.PhoneNumber).HasColumnName("PhoneNumber");
                e.Property(x => x.DateOfBirth).HasColumnName("DateOfBirth");
                e.Property(x => x.Role).HasColumnName("Role");
                e.Property(x => x.IsActive).HasColumnName("IsActive");
                e.Property(x => x.IsVerified).HasColumnName("IsVerified");
                e.Property(x => x.CreatedAt).HasColumnName("CreatedAt");
                e.Property(x => x.UpdatedAt).HasColumnName("UpdatedAt");
                e.Property(x => x.LastLoginAt).HasColumnName("LastLoginAt");
            });
            modelBuilder.Entity<UserAddress>().ToTable("user_addresses");
            modelBuilder.Entity<UserSettings>(e =>
            {
                e.ToTable("user_settings");
                e.Property(x => x.Id).HasColumnName("Id");
                e.Property(x => x.UserId).HasColumnName("UserId");
                e.Property(x => x.Language).HasColumnName("Language");
                e.Property(x => x.Currency).HasColumnName("Currency");
                e.Property(x => x.Theme).HasColumnName("Theme");
                e.Property(x => x.NotifyEmail).HasColumnName("NotifyEmail");
                e.Property(x => x.NotifyPush).HasColumnName("NotifyPush");
                e.Property(x => x.NotifySms).HasColumnName("NotifySms");
            });
            modelBuilder.Entity<LoginHistory>().ToTable("login_history");
            modelBuilder.Entity<RefreshToken>().ToTable("refresh_tokens");
            modelBuilder.Entity<Client>().ToTable("clients");
            modelBuilder.Entity<ClientAddress>().ToTable("client_addresses");
            modelBuilder.Entity<Account>().ToTable("accounts");
            modelBuilder.Entity<Card>().ToTable("cards");
            modelBuilder.Entity<Transaction>().ToTable("transactions");
            modelBuilder.Entity<CashierSession>().ToTable("cashier_sessions");
            modelBuilder.Entity<FraudAlert>().ToTable("fraud_alerts");
            modelBuilder.Entity<AuditLog>().ToTable("audit_log");
            // User
            modelBuilder.Entity<User>()
                .HasOne(u => u.Address)
                .WithOne(a => a.User)
                .HasForeignKey<UserAddress>(a => a.UserId);

            modelBuilder.Entity<User>()
                .HasOne(u => u.Settings)
                .WithOne(s => s.User)
                .HasForeignKey<UserSettings>(s => s.UserId);

            modelBuilder.Entity<User>()
                .HasMany(u => u.LoginHistory)
                .WithOne(l => l.User)
                .HasForeignKey(l => l.UserId);

            modelBuilder.Entity<User>()
                .HasMany(u => u.RefreshTokens)
                .WithOne(r => r.User)
                .HasForeignKey(r => r.UserId);

            // Client
            modelBuilder.Entity<Client>()
                .HasOne(c => c.Address)
                .WithOne(a => a.Client)
                .HasForeignKey<ClientAddress>(a => a.ClientId);

            modelBuilder.Entity<Client>()
                .HasMany(c => c.Accounts)
                .WithOne(a => a.Client)
                .HasForeignKey(a => a.ClientId);

            // Account
            modelBuilder.Entity<Account>()
                .HasMany(a => a.Cards)
                .WithOne(c => c.Account)
                .HasForeignKey(c => c.AccountId);

            // Transaction — два FK на Account
            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.FromAccount)
                .WithMany(a => a.OutgoingTransactions)
                .HasForeignKey(t => t.FromAccountId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.ToAccount)
                .WithMany(a => a.IncomingTransactions)
                .HasForeignKey(t => t.ToAccountId)
                .OnDelete(DeleteBehavior.Restrict);

            // FraudAlert
            modelBuilder.Entity<FraudAlert>()
                .HasOne(f => f.Transaction)
                .WithOne()
                .HasForeignKey<FraudAlert>(f => f.TransactionId);

            // Decimal precision
            modelBuilder.Entity<Account>()
                .Property(a => a.Balance).HasPrecision(18, 2);
            modelBuilder.Entity<Account>()
                .Property(a => a.AvailableBalance).HasPrecision(18, 2);
            modelBuilder.Entity<Transaction>()
                .Property(t => t.Amount).HasPrecision(18, 2);
            modelBuilder.Entity<Transaction>()
                .Property(t => t.Fee).HasPrecision(18, 2);
        }
    }
}
