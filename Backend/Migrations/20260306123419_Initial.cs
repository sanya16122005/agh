using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Migrations
{
    /// <inheritdoc />
    public partial class Initial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Accounts_Clients_ClientId",
                table: "Accounts");

            migrationBuilder.DropForeignKey(
                name: "FK_AuditLogs_Users_UserId",
                table: "AuditLogs");

            migrationBuilder.DropForeignKey(
                name: "FK_Cards_Accounts_AccountId",
                table: "Cards");

            migrationBuilder.DropForeignKey(
                name: "FK_CashierSessions_Users_CashierUserId",
                table: "CashierSessions");

            migrationBuilder.DropForeignKey(
                name: "FK_ClientAddresses_Clients_ClientId",
                table: "ClientAddresses");

            migrationBuilder.DropForeignKey(
                name: "FK_FraudAlerts_Transactions_TransactionId",
                table: "FraudAlerts");

            migrationBuilder.DropForeignKey(
                name: "FK_FraudAlerts_Users_ResolverId",
                table: "FraudAlerts");

            migrationBuilder.DropForeignKey(
                name: "FK_LoginHistories_Users_UserId",
                table: "LoginHistories");

            migrationBuilder.DropForeignKey(
                name: "FK_RefreshTokens_Users_UserId",
                table: "RefreshTokens");

            migrationBuilder.DropForeignKey(
                name: "FK_Transactions_Accounts_FromAccountId",
                table: "Transactions");

            migrationBuilder.DropForeignKey(
                name: "FK_Transactions_Accounts_ToAccountId",
                table: "Transactions");

            migrationBuilder.DropForeignKey(
                name: "FK_Transactions_CashierSessions_CashierSessionId",
                table: "Transactions");

            migrationBuilder.DropForeignKey(
                name: "FK_UserAddresses_Users_UserId",
                table: "UserAddresses");

            migrationBuilder.DropForeignKey(
                name: "FK_UserSettings_Users_UserId",
                table: "UserSettings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Users",
                table: "Users");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Transactions",
                table: "Transactions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Clients",
                table: "Clients");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Cards",
                table: "Cards");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Accounts",
                table: "Accounts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_UserSettings",
                table: "UserSettings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_UserAddresses",
                table: "UserAddresses");

            migrationBuilder.DropPrimaryKey(
                name: "PK_RefreshTokens",
                table: "RefreshTokens");

            migrationBuilder.DropPrimaryKey(
                name: "PK_LoginHistories",
                table: "LoginHistories");

            migrationBuilder.DropPrimaryKey(
                name: "PK_FraudAlerts",
                table: "FraudAlerts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ClientAddresses",
                table: "ClientAddresses");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CashierSessions",
                table: "CashierSessions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_AuditLogs",
                table: "AuditLogs");

            migrationBuilder.RenameTable(
                name: "Users",
                newName: "users");

            migrationBuilder.RenameTable(
                name: "Transactions",
                newName: "transactions");

            migrationBuilder.RenameTable(
                name: "Clients",
                newName: "clients");

            migrationBuilder.RenameTable(
                name: "Cards",
                newName: "cards");

            migrationBuilder.RenameTable(
                name: "Accounts",
                newName: "accounts");

            migrationBuilder.RenameTable(
                name: "UserSettings",
                newName: "user_settings");

            migrationBuilder.RenameTable(
                name: "UserAddresses",
                newName: "user_addresses");

            migrationBuilder.RenameTable(
                name: "RefreshTokens",
                newName: "refresh_tokens");

            migrationBuilder.RenameTable(
                name: "LoginHistories",
                newName: "login_history");

            migrationBuilder.RenameTable(
                name: "FraudAlerts",
                newName: "fraud_alerts");

            migrationBuilder.RenameTable(
                name: "ClientAddresses",
                newName: "client_addresses");

            migrationBuilder.RenameTable(
                name: "CashierSessions",
                newName: "cashier_sessions");

            migrationBuilder.RenameTable(
                name: "AuditLogs",
                newName: "audit_log");

            migrationBuilder.RenameIndex(
                name: "IX_Transactions_ToAccountId",
                table: "transactions",
                newName: "IX_transactions_ToAccountId");

            migrationBuilder.RenameIndex(
                name: "IX_Transactions_FromAccountId",
                table: "transactions",
                newName: "IX_transactions_FromAccountId");

            migrationBuilder.RenameIndex(
                name: "IX_Transactions_CashierSessionId",
                table: "transactions",
                newName: "IX_transactions_CashierSessionId");

            migrationBuilder.RenameIndex(
                name: "IX_Cards_AccountId",
                table: "cards",
                newName: "IX_cards_AccountId");

            migrationBuilder.RenameIndex(
                name: "IX_Accounts_ClientId",
                table: "accounts",
                newName: "IX_accounts_ClientId");

            migrationBuilder.RenameIndex(
                name: "IX_UserSettings_UserId",
                table: "user_settings",
                newName: "IX_user_settings_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_UserAddresses_UserId",
                table: "user_addresses",
                newName: "IX_user_addresses_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_RefreshTokens_UserId",
                table: "refresh_tokens",
                newName: "IX_refresh_tokens_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_LoginHistories_UserId",
                table: "login_history",
                newName: "IX_login_history_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_FraudAlerts_TransactionId",
                table: "fraud_alerts",
                newName: "IX_fraud_alerts_TransactionId");

            migrationBuilder.RenameIndex(
                name: "IX_FraudAlerts_ResolverId",
                table: "fraud_alerts",
                newName: "IX_fraud_alerts_ResolverId");

            migrationBuilder.RenameIndex(
                name: "IX_ClientAddresses_ClientId",
                table: "client_addresses",
                newName: "IX_client_addresses_ClientId");

            migrationBuilder.RenameIndex(
                name: "IX_CashierSessions_CashierUserId",
                table: "cashier_sessions",
                newName: "IX_cashier_sessions_CashierUserId");

            migrationBuilder.RenameIndex(
                name: "IX_AuditLogs_UserId",
                table: "audit_log",
                newName: "IX_audit_log_UserId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_users",
                table: "users",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_transactions",
                table: "transactions",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_clients",
                table: "clients",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_cards",
                table: "cards",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_accounts",
                table: "accounts",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_user_settings",
                table: "user_settings",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_user_addresses",
                table: "user_addresses",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_refresh_tokens",
                table: "refresh_tokens",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_login_history",
                table: "login_history",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_fraud_alerts",
                table: "fraud_alerts",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_client_addresses",
                table: "client_addresses",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_cashier_sessions",
                table: "cashier_sessions",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_audit_log",
                table: "audit_log",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_accounts_clients_ClientId",
                table: "accounts",
                column: "ClientId",
                principalTable: "clients",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_audit_log_users_UserId",
                table: "audit_log",
                column: "UserId",
                principalTable: "users",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_cards_accounts_AccountId",
                table: "cards",
                column: "AccountId",
                principalTable: "accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_cashier_sessions_users_CashierUserId",
                table: "cashier_sessions",
                column: "CashierUserId",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_client_addresses_clients_ClientId",
                table: "client_addresses",
                column: "ClientId",
                principalTable: "clients",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_fraud_alerts_transactions_TransactionId",
                table: "fraud_alerts",
                column: "TransactionId",
                principalTable: "transactions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_fraud_alerts_users_ResolverId",
                table: "fraud_alerts",
                column: "ResolverId",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_login_history_users_UserId",
                table: "login_history",
                column: "UserId",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_refresh_tokens_users_UserId",
                table: "refresh_tokens",
                column: "UserId",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_transactions_accounts_FromAccountId",
                table: "transactions",
                column: "FromAccountId",
                principalTable: "accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_transactions_accounts_ToAccountId",
                table: "transactions",
                column: "ToAccountId",
                principalTable: "accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_transactions_cashier_sessions_CashierSessionId",
                table: "transactions",
                column: "CashierSessionId",
                principalTable: "cashier_sessions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_user_addresses_users_UserId",
                table: "user_addresses",
                column: "UserId",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_user_settings_users_UserId",
                table: "user_settings",
                column: "UserId",
                principalTable: "users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_accounts_clients_ClientId",
                table: "accounts");

            migrationBuilder.DropForeignKey(
                name: "FK_audit_log_users_UserId",
                table: "audit_log");

            migrationBuilder.DropForeignKey(
                name: "FK_cards_accounts_AccountId",
                table: "cards");

            migrationBuilder.DropForeignKey(
                name: "FK_cashier_sessions_users_CashierUserId",
                table: "cashier_sessions");

            migrationBuilder.DropForeignKey(
                name: "FK_client_addresses_clients_ClientId",
                table: "client_addresses");

            migrationBuilder.DropForeignKey(
                name: "FK_fraud_alerts_transactions_TransactionId",
                table: "fraud_alerts");

            migrationBuilder.DropForeignKey(
                name: "FK_fraud_alerts_users_ResolverId",
                table: "fraud_alerts");

            migrationBuilder.DropForeignKey(
                name: "FK_login_history_users_UserId",
                table: "login_history");

            migrationBuilder.DropForeignKey(
                name: "FK_refresh_tokens_users_UserId",
                table: "refresh_tokens");

            migrationBuilder.DropForeignKey(
                name: "FK_transactions_accounts_FromAccountId",
                table: "transactions");

            migrationBuilder.DropForeignKey(
                name: "FK_transactions_accounts_ToAccountId",
                table: "transactions");

            migrationBuilder.DropForeignKey(
                name: "FK_transactions_cashier_sessions_CashierSessionId",
                table: "transactions");

            migrationBuilder.DropForeignKey(
                name: "FK_user_addresses_users_UserId",
                table: "user_addresses");

            migrationBuilder.DropForeignKey(
                name: "FK_user_settings_users_UserId",
                table: "user_settings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_users",
                table: "users");

            migrationBuilder.DropPrimaryKey(
                name: "PK_transactions",
                table: "transactions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_clients",
                table: "clients");

            migrationBuilder.DropPrimaryKey(
                name: "PK_cards",
                table: "cards");

            migrationBuilder.DropPrimaryKey(
                name: "PK_accounts",
                table: "accounts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_user_settings",
                table: "user_settings");

            migrationBuilder.DropPrimaryKey(
                name: "PK_user_addresses",
                table: "user_addresses");

            migrationBuilder.DropPrimaryKey(
                name: "PK_refresh_tokens",
                table: "refresh_tokens");

            migrationBuilder.DropPrimaryKey(
                name: "PK_login_history",
                table: "login_history");

            migrationBuilder.DropPrimaryKey(
                name: "PK_fraud_alerts",
                table: "fraud_alerts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_client_addresses",
                table: "client_addresses");

            migrationBuilder.DropPrimaryKey(
                name: "PK_cashier_sessions",
                table: "cashier_sessions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_audit_log",
                table: "audit_log");

            migrationBuilder.RenameTable(
                name: "users",
                newName: "Users");

            migrationBuilder.RenameTable(
                name: "transactions",
                newName: "Transactions");

            migrationBuilder.RenameTable(
                name: "clients",
                newName: "Clients");

            migrationBuilder.RenameTable(
                name: "cards",
                newName: "Cards");

            migrationBuilder.RenameTable(
                name: "accounts",
                newName: "Accounts");

            migrationBuilder.RenameTable(
                name: "user_settings",
                newName: "UserSettings");

            migrationBuilder.RenameTable(
                name: "user_addresses",
                newName: "UserAddresses");

            migrationBuilder.RenameTable(
                name: "refresh_tokens",
                newName: "RefreshTokens");

            migrationBuilder.RenameTable(
                name: "login_history",
                newName: "LoginHistories");

            migrationBuilder.RenameTable(
                name: "fraud_alerts",
                newName: "FraudAlerts");

            migrationBuilder.RenameTable(
                name: "client_addresses",
                newName: "ClientAddresses");

            migrationBuilder.RenameTable(
                name: "cashier_sessions",
                newName: "CashierSessions");

            migrationBuilder.RenameTable(
                name: "audit_log",
                newName: "AuditLogs");

            migrationBuilder.RenameIndex(
                name: "IX_transactions_ToAccountId",
                table: "Transactions",
                newName: "IX_Transactions_ToAccountId");

            migrationBuilder.RenameIndex(
                name: "IX_transactions_FromAccountId",
                table: "Transactions",
                newName: "IX_Transactions_FromAccountId");

            migrationBuilder.RenameIndex(
                name: "IX_transactions_CashierSessionId",
                table: "Transactions",
                newName: "IX_Transactions_CashierSessionId");

            migrationBuilder.RenameIndex(
                name: "IX_cards_AccountId",
                table: "Cards",
                newName: "IX_Cards_AccountId");

            migrationBuilder.RenameIndex(
                name: "IX_accounts_ClientId",
                table: "Accounts",
                newName: "IX_Accounts_ClientId");

            migrationBuilder.RenameIndex(
                name: "IX_user_settings_UserId",
                table: "UserSettings",
                newName: "IX_UserSettings_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_user_addresses_UserId",
                table: "UserAddresses",
                newName: "IX_UserAddresses_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_refresh_tokens_UserId",
                table: "RefreshTokens",
                newName: "IX_RefreshTokens_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_login_history_UserId",
                table: "LoginHistories",
                newName: "IX_LoginHistories_UserId");

            migrationBuilder.RenameIndex(
                name: "IX_fraud_alerts_TransactionId",
                table: "FraudAlerts",
                newName: "IX_FraudAlerts_TransactionId");

            migrationBuilder.RenameIndex(
                name: "IX_fraud_alerts_ResolverId",
                table: "FraudAlerts",
                newName: "IX_FraudAlerts_ResolverId");

            migrationBuilder.RenameIndex(
                name: "IX_client_addresses_ClientId",
                table: "ClientAddresses",
                newName: "IX_ClientAddresses_ClientId");

            migrationBuilder.RenameIndex(
                name: "IX_cashier_sessions_CashierUserId",
                table: "CashierSessions",
                newName: "IX_CashierSessions_CashierUserId");

            migrationBuilder.RenameIndex(
                name: "IX_audit_log_UserId",
                table: "AuditLogs",
                newName: "IX_AuditLogs_UserId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Users",
                table: "Users",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Transactions",
                table: "Transactions",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Clients",
                table: "Clients",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Cards",
                table: "Cards",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Accounts",
                table: "Accounts",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_UserSettings",
                table: "UserSettings",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_UserAddresses",
                table: "UserAddresses",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_RefreshTokens",
                table: "RefreshTokens",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_LoginHistories",
                table: "LoginHistories",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_FraudAlerts",
                table: "FraudAlerts",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ClientAddresses",
                table: "ClientAddresses",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CashierSessions",
                table: "CashierSessions",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AuditLogs",
                table: "AuditLogs",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Accounts_Clients_ClientId",
                table: "Accounts",
                column: "ClientId",
                principalTable: "Clients",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AuditLogs_Users_UserId",
                table: "AuditLogs",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Cards_Accounts_AccountId",
                table: "Cards",
                column: "AccountId",
                principalTable: "Accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CashierSessions_Users_CashierUserId",
                table: "CashierSessions",
                column: "CashierUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ClientAddresses_Clients_ClientId",
                table: "ClientAddresses",
                column: "ClientId",
                principalTable: "Clients",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_FraudAlerts_Transactions_TransactionId",
                table: "FraudAlerts",
                column: "TransactionId",
                principalTable: "Transactions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_FraudAlerts_Users_ResolverId",
                table: "FraudAlerts",
                column: "ResolverId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_LoginHistories_Users_UserId",
                table: "LoginHistories",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_RefreshTokens_Users_UserId",
                table: "RefreshTokens",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Transactions_Accounts_FromAccountId",
                table: "Transactions",
                column: "FromAccountId",
                principalTable: "Accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Transactions_Accounts_ToAccountId",
                table: "Transactions",
                column: "ToAccountId",
                principalTable: "Accounts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Transactions_CashierSessions_CashierSessionId",
                table: "Transactions",
                column: "CashierSessionId",
                principalTable: "CashierSessions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_UserAddresses_Users_UserId",
                table: "UserAddresses",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_UserSettings_Users_UserId",
                table: "UserSettings",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
