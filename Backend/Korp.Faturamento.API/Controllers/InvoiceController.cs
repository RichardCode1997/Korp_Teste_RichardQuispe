using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Korp.Faturamento.API.Data;
using Korp.Faturamento.API.Models;
using Korp.Estoque.API.Models;

namespace Korp.Faturamento.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InvoiceController : ControllerBase
    {
        private readonly BillingDbContext _context;

        public InvoiceController(BillingDbContext context)
        {
            _context = context;
        }

        // GET: api/Invoice
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoices()
        {
            // Returns all invoices including their line items
            return await _context.Invoices.Include(i => i.Items).ToListAsync();
        }

        // POST: api/Invoice (Create New Invoice)
        [HttpPost]
        public async Task<ActionResult<Invoice>> CreateInvoice(Invoice invoice)
        {
            // Requirement: Sequential and automatic numbering
            var lastInvoice = await _context.Invoices.OrderByDescending(i => i.Number).FirstOrDefaultAsync();
            invoice.Number = (lastInvoice == null) ? 1 : lastInvoice.Number + 1;

            invoice.Date = DateTime.Now;
            invoice.Status = "Open"; // Default status

            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetInvoices), new { id = invoice.Id }, invoice);
        }

        // POST: api/Invoice/5/close
        [HttpPost("{id}/close")]
        public async Task<IActionResult> CloseInvoice(int id)
        {
            // 1. Start a Transaction to ensure atomic operation (All or Nothing)
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var invoice = await _context.Invoices
                    .Include(i => i.Items)
                    .FirstOrDefaultAsync(i => i.Id == id);

                if (invoice == null) return NotFound("Invoice not found.");
                if (invoice.Status == "Closed") return BadRequest("Invoice is already closed.");

                foreach (var item in invoice.Items)
                {
                    // 2. Direct access to the Products table via DbSet
                    var product = await _context.Set<Product>().FindAsync(item.ProductId);

                    if (product == null)
                        return BadRequest($"Product ID {item.ProductId} not found.");

                    if (product.Balance < item.Quantity)
                        return BadRequest($"Insufficient stock for product: {product.Description}");

                    // 3. Update the Inventory Balance
                    product.Balance -= item.Quantity;
                }

                // 4. Update Invoice Status to Closed
                invoice.Status = "Closed";

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { message = "Invoice closed and stock updated successfully." });
            }
            catch (Exception ex)
            {
                // Rollback in case of any internal error
                await transaction.RollbackAsync();
                return StatusCode(500, $"Internal error: {ex.Message}");
            }
        }
    }
}