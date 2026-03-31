import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product'; // Updated to match your new Product interface

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Your .NET API URL
  private apiUrl = 'http://localhost:5133/api/Products';

  constructor(private http: HttpClient) { }

  /**
   * Fetches all products from the Inventory Backend
   */
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  /**
   * Sends a new product to the backend for registration
   * @param product The Product object to be created
   */
  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }
}
