import { Component, OnInit } from '@angular/core';
import { BillingService } from '../../services/billing.service';
import { ProductService } from '../../services/product.service';
import { Invoice, InvoiceItem } from '../../models/invoice';
import { Product } from '../../models/product';

@Component({
  selector: 'app-billing',
  templateUrl: './billing.component.html',
  styleUrls: ['./billing.component.css']
})
export class BillingComponent implements OnInit {
  invoices: Invoice[] = [];
  products: Product[] = [];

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
   * Helper to find a product by ID safely
   */
  getProduct(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  loadInvoices(): void {
    this.billingService.getInvoices().subscribe({
      next: (data: Invoice[]) => {
        this.invoices = data;
      },
      error: (err) => console.error('Error loading invoices:', err)
    });
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data: Product[]) => {
        this.products = data;
      },
      error: (err) => console.error('Error loading products:', err)
    });
  }

  addItem(): void {
    if (this.selectedProductId > 0 && this.quantity > 0) {
      this.tempInvoiceItems.push({
        id: 0,
        invoiceId: 0,
        productId: Number(this.selectedProductId),
        quantity: this.quantity
      });
      this.selectedProductId = 0;
      this.quantity = 1;
    }
  }

  saveInvoice(): void {
    if (this.tempInvoiceItems.length === 0) return;

    const newInvoice: Invoice = {
      id: 0,
      number: 0,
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
