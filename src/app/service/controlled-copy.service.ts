import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ControlledCopy } from '../company/models/controlled-copy.model';

@Injectable({
  providedIn: 'root'
})
export class ControlledCopyService {
  private apiUrl = `${environment.apiURL}api/v1/controlled-copies`;

  constructor(private http: HttpClient) { }

  private headers(): HttpHeaders {
    const token = localStorage.getItem('access_token') || '';
    return new HttpHeaders({ 'x-access-token': token });
  }

  getAll(): Observable<ControlledCopy[]> {
    return this.http.get<ControlledCopy[]>(this.apiUrl, { headers: this.headers() });
  }

  getById(id: string): Observable<ControlledCopy> {
    return this.http.get<ControlledCopy>(`${this.apiUrl}/${id}`, { headers: this.headers() });
  }

  create(data: ControlledCopy): Observable<ControlledCopy> {
    return this.http.post<ControlledCopy>(this.apiUrl, data, { headers: this.headers() });
  }

  update(id: string, data: ControlledCopy): Observable<ControlledCopy> {
    return this.http.put<ControlledCopy>(`${this.apiUrl}/${id}`, data, { headers: this.headers() });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.headers() });
  }

  recall(id: string): Observable<ControlledCopy> {
    return this.http.post<ControlledCopy>(`${this.apiUrl}/${id}/recall`, {}, { headers: this.headers() });
  }

  return(id: string, data: any): Observable<ControlledCopy> {
    return this.http.post<ControlledCopy>(`${this.apiUrl}/${id}/return`, data, { headers: this.headers() });
  }

  getAuditTrail(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${id}/audit-trail`, { headers: this.headers() });
  }

  export(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/export`, { responseType: 'blob', headers: this.headers() });
  }

  acknowledge(id: string, data: { acknowledgedBy: string; signature?: string; notes?: string }): Observable<ControlledCopy> {
    return this.http.post<ControlledCopy>(`${this.apiUrl}/${id}/acknowledge`, data, { headers: this.headers() });
  }

  getDistributionHistory(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${id}/distribution-history`, { headers: this.headers() });
  }

  recordDistributionEvent(id: string, event: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/distribution-event`, event, { headers: this.headers() });
  }

  getDistributionReport(filters?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/distribution-report`, { params: filters, headers: this.headers() });
  }
}
