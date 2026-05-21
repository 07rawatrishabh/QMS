import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class BmrRecordService {
  private apiUrl = `${environment.apiURL}api/v1/bmr-records`;

  constructor(private http: HttpClient) {}

  private headers(): HttpHeaders {
    const token = localStorage.getItem('access_token') || '';
    return new HttpHeaders({ 'x-access-token': token });
  }

  getOrCreate(bmrTemplateId: number): Observable<any> {
    return this.http.get<any>(this.apiUrl, {
      params: { bmr_template_id: bmrTemplateId },
      headers: this.headers()
    });
  }

  patch(id: number, data: any): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${id}`, data, { headers: this.headers() });
  }
}
