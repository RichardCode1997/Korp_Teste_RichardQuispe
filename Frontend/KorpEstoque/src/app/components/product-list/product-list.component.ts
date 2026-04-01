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
  errorMessage: string | null = null;
  newProduct: Product = this.getEmptyProduct();

  constructor(
    private productService: ProductService,
    private billingService: BillingService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }


  private generateNextCode(): string {
    if (!this.products || this.products.length === 0) return 'P001';

    const numericCodes = this.products.map(p => {
      const match = p.code.match(/\d+/);
      return match ? parseInt(match[0], 10) : 0;
    });

    const maxCode = Math.max(...numericCodes);
    return 'P' + (maxCode + 1).toString().padStart(3, '0');
  }


  private updateNextCode(): void {
    this.newProduct.code = this.generateNextCode();
  }

  private getEmptyProduct(): Product {
    return { id: 0, code: '', description: '', balance: 0 };
  }

  isFormInvalid(): boolean {
    return !this.newProduct.code.trim() ||
           !this.newProduct.description.trim() ||
           this.newProduct.balance <= 0;
  }

  loadData(): void {
    this.errorMessage = null;

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;

        this.updateNextCode();
      },
      error: (err) => {
        this.errorMessage = 'Critical: Could not connect to the Inventory Service.';
        console.error('Inventory API Error:', err);
      }
    });

    this.billingService.getInvoices().subscribe({
      next: (data) => this.invoices = data,
      error: (err) => console.error('Billing API Error:', err)
    });
  }

  isStockCompromised(productId: number, currentBalance: number): boolean {
    const pendingUnits = this.invoices
      .filter(inv => inv.status === 'Open')
      .reduce((acc, inv) => {
        const item = inv.items.find(i => i.productId === productId);
        return acc + (item ? item.quantity : 0);
      }, 0);

    return currentBalance < 5 || (currentBalance - pendingUnits) < 0;
  }

  saveProduct(): void {
    this.errorMessage = null;

    this.productService.createProduct(this.newProduct).subscribe({
      next: () => {
        // Step 1: Request fresh data from the API to ensure the list is updated
        this.productService.getProducts().subscribe({
          next: (data) => {
            // Step 2: Update the local products array
            this.products = data;

            // Step 3: Reset the object to its default empty state
            this.newProduct = this.getEmptyProduct();

            // Step 4: Calculate and assign the next available code (e.g., P009)
            this.updateNextCode();

            // Step 5: Notify the user and refresh the UI
            alert('Product saved successfully');
          },
          error: (err) => {
            this.errorMessage = 'Data sync error after saving.';
            console.error(err);
          }
        });
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Server Error: The product could not be saved.';
        console.error('Validation or Persistence Error:', err);
      }
    });
  }
}
