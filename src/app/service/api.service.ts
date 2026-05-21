import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface PagedResult<T> {
  total: number;
  items: T[];
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = `${environment.apiURL}api/v1`;
  constructor(private http: HttpClient) {}

  private headers(): HttpHeaders {
    const token = localStorage.getItem('access_token') || '';
    return new HttpHeaders({ 'x-access-token': token });
  }

  private buildParams(params?: Record<string, any>): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== null && v !== undefined) {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return httpParams;
  }

  get<T>(path: string, params?: Record<string, any>): Observable<T> {
    return this.http.get<T>(`${this.base}/${path}`, { params: this.buildParams(params), headers: this.headers() });
  }

  getFromRoot<T>(path: string, params?: Record<string, any>): Observable<T> {
    return this.http.get<T>(`${environment.apiURL}${path}`, { params: this.buildParams(params), headers: this.headers() });
  }

  post<T>(path: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.base}/${path}`, body, { headers: this.headers() });
  }

  postFormData<T>(path: string, body: FormData): Observable<T> {
    const token = localStorage.getItem('access_token') || '';
    return this.http.post<T>(`${this.base}/${path}`, body, {
      headers: new HttpHeaders({ 'x-access-token': token }),
    });
  }

  put<T>(path: string, body: any): Observable<T> {
    return this.http.put<T>(`${this.base}/${path}`, body, { headers: this.headers() });
  }

  putFormData<T>(path: string, body: FormData): Observable<T> {
    return this.http.put<T>(`${this.base}/${path}`, body, { headers: this.headers() });
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${this.base}/${path}`, { headers: this.headers() });
  }

  postAction<T>(path: string, body: any = {}): Observable<T> {
    return this.http.post<T>(`${this.base}/${path}`, body, { headers: this.headers() });
  }
}