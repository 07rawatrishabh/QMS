import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AvailableBMR, BPRListItem, BPR } from '../models/bpr.model';

@Injectable({
  providedIn: 'root'
})
export class BPRService {
  private apiUrl = `${environment.apiURL}api/v1/bpr`;

  constructor(private http: HttpClient) { }

  private headers(): HttpHeaders {
    const token = localStorage.getItem('access_token') || '';
    return new HttpHeaders({ 'x-access-token': token });
  }

  list(params: any): Observable<{ items: BPRListItem[], total: number }> {
    return this.http.get<{ items: BPRListItem[], total: number }>(this.apiUrl, { params, headers: this.headers() });
  }

  getById(id: number): Observable<BPR> {
    return this.http.get<BPR>(`${this.apiUrl}/${id}`, { headers: this.headers() });
  }

  getAvailableBMRs(): Observable<AvailableBMR[]> {
    return this.http.get<AvailableBMR[]>(`${this.apiUrl}/available-bmrs`, { headers: this.headers() });
  }

  create(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, data, { headers: this.headers() });
  }

  update(id: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data, { headers: this.headers() });
  }

  start(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/start`, {}, { headers: this.headers() });
  }

  complete(id: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/complete`, data, { headers: this.headers() });
  }

  esign(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/esign`, {}, { headers: this.headers() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.headers() });
  }
}
