using Korp.Estoque.API.Models;
using Korp.Faturamento.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;

namespace Korp.Faturamento.API.Data
{
    public class BillingDbContext : DbContext
    {
        public BillingDbContext(DbContextOptions<BillingDbContext> options) : base(options) { }

        // Define the tables managed by the Billing Microservice
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<InvoiceItem> InvoiceItems { get; set; }
        public DbSet<Product> Products { get; set; }

        /**
         * Model configuration to ensure Entity Framework maps correctly
         * to the existing SQL Server table names.
         */
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Mapping the classes to the corresponding English table names in SQL
            modelBuilder.Entity<Invoice>().ToTable("Invoices");
            modelBuilder.Entity<InvoiceItem>().ToTable("InvoiceItems");
        }
    }
}