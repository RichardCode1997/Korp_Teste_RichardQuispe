using Microsoft.EntityFrameworkCore;
using Korp.Estoque.API.Models;

namespace Korp.Estoque.API.Data
{
    public class InventoryDbContext : DbContext
    {
        public InventoryDbContext(DbContextOptions<InventoryDbContext> options) : base(options) { }

        // Main table for the Inventory Microservice
        public DbSet<Product> Products { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Explicitly mapping the Product model to the Products table in SQL
            modelBuilder.Entity<Product>().ToTable("Products");
        }
    }
}