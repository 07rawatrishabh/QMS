import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService, ApiResponse } from './http-client.service';
import { Specification } from '../models/specification.model';

@Injectable({ providedIn: 'root' })
export class SpecificationService {
  private endpoint = '/specifications';

  constructor(private http: HttpClientService) {}

  getAll(): Observable<ApiResponse<Specification>> {
    return this.http.get<Specification>(this.endpoint) as Observable<ApiResponse<Specification>>;
  }

  getById(id: string): Observable<Specification> {
    return this.http.get<Specification>(`${this.endpoint}/${id}`) as Observable<Specification>;
  }

  create(data: any): Observable<Specification> {
    return this.http.post<Specification>(this.endpoint, data) as Observable<Specification>;
  }

  update(id: string, data: any): Observable<Specification> {
    return this.http.put<Specification>(`${this.endpoint}/${id}`, data) as Observable<Specification>;
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`) as Observable<void>;
  }
}
