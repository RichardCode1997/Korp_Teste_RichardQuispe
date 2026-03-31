import { Component, OnInit } from '@angular/core';
import { BillingService } from '../../services/billing.service';
import { ProductService } from '../../services/product.service';
// Ensure these paths match your models folder
import { Invoice, InvoiceItem } from '../../models/invoice';
import { Product } from '../../models/product';

@Component({
  selector: 'app-billing',
  templateUrl: './billing.component.html',
  styleUrls: ['./billing.component.css']
})
export class BillingComponent implements OnInit {
  // Using specific interfaces instead of 'any'
  invoices: Invoice[] = [];
  products: Product[] = [];

  // Form properties for two-way binding
  selectedProductId: number = 0;
  quantity: number = 1;
  tempInvoiceItems: InvoiceItem[] = [];

  constructor(
    private billingService: BillingService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadInvoices();
    this.loadProducts();
  }

  /**
   * Fetches all invoices and synchronizes with the local array
   */
  loadInvoices(): void {
    this.billingService.getInvoices().subscribe({
      next: (data: Invoice[]) => {
        this.invoices = data;
      },
      error: (err) => console.error('Error loading invoices:', err)
    });
  }

  /**
   * Fetches products to display names and current stock levels
   */
  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data: Product[]) => {
        this.products = data;
      },
      error: (err) => console.error('Error loading products:', err)
    });
  }

  /**
   * Adds an item to a temporary buffer before generating the final invoice
   */
  addItem(): void {
    if (this.selectedProductId > 0 && this.quantity > 0) {
      this.tempInvoiceItems.push({
        id: 0, // Default for new items
        invoiceId: 0, // Linked by backend during save
        productId: Number(this.selectedProductId),
        quantity: this.quantity
      });

      // Reset UI fields
      this.selectedProductId = 0;
      this.quantity = 1;
    }
  }

  /**
   * Maps the temporary list to the Backend model and saves it
   */
  saveInvoice(): void {
    if (this.tempInvoiceItems.length === 0) return;

    // Creating the object following your C# 'Invoice' class structure
    const newInvoice: Invoice = {
      id: 0, // Primary Key handled by DB
      number: 0, // Sequential number handled by Backend logic
      date: new Date().toISOString(),
      status: 'Open',
      items: this.tempInvoiceItems
    };

    this.billingService.createInvoice(newInvoice).subscribe({
      next: () => {
        alert('Invoice generated successfully.');
        this.loadInvoices();
        this.tempInvoiceItems = [];
      },
      error: (err) => alert('Error: ' + (err.error?.message || 'Failed to save'))
    });
  }

  /**
   * Triggers the finalization process (Close & Sync stock)
   */
  finalizeInvoice(id: number): void {
    if (!id) return;

    this.billingService.closeInvoice(id).subscribe({
      next: () => {
        alert('Success: Invoice finalized and stock synchronized.');
        this.loadInvoices();
        this.loadProducts();
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.error || "Insufficient stock.";
        alert('Attention: ' + errorMessage);
      }
    });
  }
}
