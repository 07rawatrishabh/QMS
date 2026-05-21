import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InternalInwardService {
  private baseUrl = environment.apiURL;

  constructor(private http: HttpClient) {}

  // Get all internal inward entries
  getAllInternalInwardEntries(): Observable<any> {
    return this.http.get(`${this.baseUrl}internal-inward`);
  }

  // Add new internal inward entry
  addInternalInward(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}internal-inward`, payload);
  }

  // Get internal inward entry by ID
  getInternalInwardById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}internal-inward/${id}`);
  }

  // Get lots related to an internal inward by some parent ID (like GRN or similar)
  getLotsByInternalInwardId(inwardId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}internal-inward/lots/${inwardId}`);
  }
}
