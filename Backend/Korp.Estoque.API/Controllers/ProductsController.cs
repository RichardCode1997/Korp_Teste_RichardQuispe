using Korp.Estoque.API.Data;
using Korp.Estoque.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Korp.Estoque.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly InventoryDbContext _context;

        public Dictionary<string, string> ErrorMessages = new Dictionary<string, string>();

        public ProductsController(InventoryDbContext context)
        {
            _context = context;
        }

        // GET: api/Products
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        {
            // Using LINQ to retrieve all products from the database asynchronously
            return await _context.Products.ToListAsync();
        }

        // POST: api/Products
        [HttpPost]
        public async Task<ActionResult<Product>> CreateProduct(Product product)
        {
            // 1. DUPLICATE VALIDATION (REQUIREMENT: ERROR HANDLING)
            // Use LINQ AnyAsync to verify if the product code already exists before persisting data
            var exists = await _context.Products.AnyAsync(p => p.Code == product.Code);

            if (exists)
            {
                // Return a 400 Bad Request with a clear English message for the Frontend UI
                return BadRequest(new { message = $"The product code '{product.Code}' is already registered in the inventory." });
            }

            try
            {
                // 2. PERSISTENCE LAYER
                // Add the new entity to the context and save changes to the database
                _context.Products.Add(product);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetProducts), new { id = product.Id }, product);
            }
            catch (DbUpdateException ex)
            {
                // Catch unexpected database exceptions to prevent the application from crashing
                return StatusCode(500, new { message = "Internal server error while saving to the database.", details = ex.Message });
            }
        }
    }
}