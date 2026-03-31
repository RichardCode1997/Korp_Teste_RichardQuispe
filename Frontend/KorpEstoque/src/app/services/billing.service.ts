import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// IMPORTA AQUÍ TU MODELO CENTRAL
import { Invoice } from '../models/invoice';

@Injectable({
  providedIn: 'root'
})
export class BillingService {
  private baseUrl = 'http://localhost:5083/api/Invoice';

  constructor(private http: HttpClient) { }

  getInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(this.baseUrl);
  }

  createInvoice(invoice: Invoice): Observable<Invoice> {
    return this.http.post<Invoice>(this.baseUrl, invoice);
  }

  closeInvoice(id: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${id}/close`, {});
  }
}
