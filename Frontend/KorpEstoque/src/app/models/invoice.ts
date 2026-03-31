/**
 * Model representing a single item within an invoice.
 * Matches 'InvoiceItem' class in Korp.Faturamento.API.Models.
 */
export interface InvoiceItem {
  id: number;
  invoiceId: number;
  productId: number;
  quantity: number;
}

/**
 * Main Invoice model (Nota Fiscal).
 * Matches 'Invoice' class in Korp.Faturamento.API.Models.
 */
export interface Invoice {
  id: number;        // The Database Primary Key
  number: number;    // The sequential numbering required by the PDF
  date: string;      // DateTime from C# comes as string/ISO in JSON
  status: string;    // "Open" or "Closed"
  items: InvoiceItem[];
}
