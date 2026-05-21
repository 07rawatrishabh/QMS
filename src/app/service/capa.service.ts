/**
 * @fileoverview CAPA (Corrective and Preventive Actions) API Service
 * Handles all CAPA-related API calls
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService } from './http-client.service';

export interface CAPA {
  id?: number;
  capa_number: string;
  description: string;
  root_cause: string;
  corrective_action?: string;
  preventive_action?: string;
  status?: string;
  organization_id: number;
  site_id?: number;
  due_date?: string;
  completed_date?: string;
  created_at?: string;
}

export interface CapaListResponse {
  total: number;
  items: CAPA[];
  page: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class CapaService {
  private endpoint = '/capas';

  constructor(private http: HttpClientService) {}

  listCapas(
    page: number = 1,
    limit: number = 10,
    search?: string,
    status?: string
  ): Observable<CapaListResponse> {
    const params: any = { page, limit };
    if (search) params.search = search;
    if (status) params.status = status;

    return this.http.get<CapaListResponse>(
      this.endpoint,
      { params }
    ) as Observable<CapaListResponse>;
  }

  getCapaById(capaId: number): Observable<CAPA> {
    return this.http.get<CAPA>(
      `${this.endpoint}/${capaId}`
    ) as Observable<CAPA>;
  }

  createCapa(capaData: CAPA): Observable<CAPA> {
    return this.http.post<CAPA>(
      this.endpoint,
      capaData
    ) as Observable<CAPA>;
  }

  updateCapa(capaId: number, capaData: Partial<CAPA>): Observable<CAPA> {
    return this.http.put<CAPA>(
      `${this.endpoint}/${capaId}`,
      capaData
    ) as Observable<CAPA>;
  }

  deleteCapa(capaId: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.endpoint}/${capaId}`
    ) as Observable<{ deleted: boolean }>;
  }
}
