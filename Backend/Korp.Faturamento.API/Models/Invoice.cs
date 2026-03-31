using System;
using System.Collections.Generic;

namespace Korp.Faturamento.API.Models
{
    public class Invoice
    {
        // Primary Key
        public int Id { get; set; }

        // Requirement: Sequential numbering
        public int Number { get; set; }

        public DateTime Date { get; set; }

        // Status can be "Open" (Aberta) or "Closed" (Fechada)
        public string Status { get; set; } = "Open";

        // Navigation property for items
        public List<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
    }
}