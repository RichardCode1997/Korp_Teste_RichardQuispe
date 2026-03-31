import { Component, OnInit } from '@angular/core';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product.service';
import { BillingService } from '../../services/billing.service';
import { Invoice } from '../../models/invoice';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  invoices: Invoice[] = [];

  // Property to store and display API error messages in the UI
  errorMessage: string | null = null;

  newProduct: Product = this.getEmptyProduct();

  /**
   * Initializes a new product object with default values.
   */
  private getEmptyProduct(): Product {
    return { id: 0, code: '', description: '', balance: 0 };
  }

  /**
   * Dependency injection of Inventory and Billing services.
   */
  constructor(
    private productService: ProductService,
    private billingService: BillingService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Fetches data from both microservices to ensure up-to-date inventory and invoice status.
   */
  loadData(): void {
    // Reset error state before loading new data
    this.errorMessage = null;

    // Load all products from the Inventory Microservice (.NET)
    this.productService.getProducts().subscribe({
      next: (data) => this.products = data,
      error: (err) => {
        this.errorMessage = 'Critical: Could not connect to the Inventory Service.';
        console.error('Inventory API Error:', err);
      }
    });

    // Load invoices from the Billing Microservice (Java/Spring)
    this.billingService.getInvoices().subscribe({
      next: (data) => this.invoices = data,
      error: (err) => console.error('Billing API Error:', err)
    });
  }

  /**
   * Evaluates if a product's stock is compromised based on pending units in "Open" invoices.
   * Business Logic: Returns true if available stock is below 5 or if pending orders exceed balance.
   */
  isStockCompromised(productId: number, currentBalance: number): boolean {
    const pendingUnits = this.invoices
      .filter(inv => inv.status === 'Open')
      .reduce((acc, inv) => {
        const item = inv.items.find(i => i.productId === productId);
        return acc + (item ? item.quantity : 0);
      }, 0);

    return currentBalance < 5 || (currentBalance - pendingUnits) < 0;
  }

  /**
   * Sends the new product data to the backend.
   * Handles unique constraint violations (e.g., duplicate codes) via the error block.
   */
  saveProduct(): void {
    // Clear previous error messages before the new request
    this.errorMessage = null;

    this.productService.createProduct(this.newProduct).subscribe({
      next: () => {
        this.loadData();
        this.newProduct = this.getEmptyProduct();
        alert('Product saved successfully');
      },
      error: (err) => {
        // Capture the specific error message sent by the .NET BadRequest response
        this.errorMessage = err.error?.message || 'Server Error: The product could not be saved.';
        console.error('Validation or Persistence Error:', err);
      }
    });
  }
}
