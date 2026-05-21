/**
 * @fileoverview Audit API Service
 * Handles all audit-related API calls
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService } from './http-client.service';

export interface Audit {
  id?: number;
  audit_number: string;
  title: string;
  description?: string;
  status?: string;
  organization_id: number;
  site_id?: number;
  scheduled_date?: string;
  start_date?: string;
  end_date?: string;
  created_at?: string;
}

export interface AuditListResponse {
  total: number;
  items: Audit[];
  page: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  private endpoint = '/audits';

  constructor(private http: HttpClientService) {}

  listAudits(
    page: number = 1,
    limit: number = 10,
    search?: string,
    status?: string
  ): Observable<AuditListResponse> {
    const params: any = { page, limit };
    if (search) params.search = search;
    if (status) params.status = status;

    return this.http.get<AuditListResponse>(
      this.endpoint,
      { params }
    ) as Observable<AuditListResponse>;
  }

  getAuditById(auditId: number): Observable<Audit> {
    return this.http.get<Audit>(
      `${this.endpoint}/${auditId}`
    ) as Observable<Audit>;
  }

  createAudit(auditData: Audit): Observable<Audit> {
    return this.http.post<Audit>(
      this.endpoint,
      auditData
    ) as Observable<Audit>;
  }

  updateAudit(auditId: number, auditData: Partial<Audit>): Observable<Audit> {
    return this.http.put<Audit>(
      `${this.endpoint}/${auditId}`,
      auditData
    ) as Observable<Audit>;
  }

  deleteAudit(auditId: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.endpoint}/${auditId}`
    ) as Observable<{ deleted: boolean }>;
  }
}
