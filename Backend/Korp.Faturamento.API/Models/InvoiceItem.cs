namespace Korp.Faturamento.API.Models
{
    public class InvoiceItem
    {
        public int Id { get; set; }
        public int InvoiceId { get; set; }

        // ID of the product from the Stock Microservice
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
}