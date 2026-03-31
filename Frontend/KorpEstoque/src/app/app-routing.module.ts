import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListComponent } from './components/product-list/product-list.component';
import { BillingComponent } from './components/billing/billing.component';

const routes: Routes = [
  // Route for Inventory Management
  { path: 'inventory', component: ProductListComponent },

  // Route for Billing & Invoices
  { path: 'billing', component: BillingComponent },

  // Default route redirection
  { path: '', redirectTo: '/inventory', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
