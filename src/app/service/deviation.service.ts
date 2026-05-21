/**
 * @fileoverview Deviation API Service
 * Handles all deviation-related API calls
 * Uses HttpClientService for HTTP operations
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService, ApiResponse } from './http-client.service';

export interface Deviation {
  id?: number;
  deviation_number: string;
  title: string;
  description?: string;
  status?: 'Open' | 'In Progress' | 'Closed';
  severity?: 'Low' | 'Medium' | 'High' | 'Critical';
  reported_by_id?: number;
  reported_by_name?: string;
  assigned_to_id?: number;
  assigned_to_name?: string;
  organization_id: number;
  organization_name?: string;
  site_id?: number;
  site_name?: string;
  due_date?: string;
  closed_date?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DeviationAction {
  id?: number;
  action: string;
  status: string;
  due_date?: string;
}

export interface DeviationDetail extends Deviation {
  actions?: DeviationAction[];
}

export interface DeviationListResponse {
  total: number;
  items: Deviation[];
  page: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class DeviationService {
  private endpoint = '/deviations';

  constructor(private http: HttpClientService) {}

  /**
   * Get all deviations
   */
  listDeviations(
    page: number = 1,
    limit: number = 10,
    search?: string,
    status?: string,
    severity?: string,
    organizationId?: number
  ): Observable<DeviationListResponse> {
    const params: any = { page, limit };
    if (search) {
      params.search = search;
    }
    if (status) {
      params.status = status;
    }
    if (severity) {
      params.severity = severity;
    }
    if (organizationId) {
      params.organization_id = organizationId;
    }

    return this.http.get<DeviationListResponse>(
      this.endpoint,
      { params }
    ) as Observable<DeviationListResponse>;
  }

  /**
   * Get deviation by ID with full details
   */
  getDeviationById(deviationId: number): Observable<DeviationDetail> {
    return this.http.get<DeviationDetail>(
      `${this.endpoint}/${deviationId}`
    ) as Observable<DeviationDetail>;
  }

  /**
   * Create new deviation
   */
  createDeviation(deviationData: Deviation): Observable<Deviation> {
    return this.http.post<Deviation>(
      this.endpoint,
      deviationData
    ) as Observable<Deviation>;
  }

  /**
   * Update deviation status
   */
  updateDeviationStatus(
    deviationId: number,
    status: 'Open' | 'In Progress' | 'Closed'
  ): Observable<Deviation> {
    return this.http.patch<Deviation>(
      `${this.endpoint}/${deviationId}/status`,
      { status }
    ) as Observable<Deviation>;
  }

  /**
   * Assign deviation to user
   */
  assignDeviation(deviationId: number, userId: number): Observable<Deviation> {
    return this.http.patch<Deviation>(
      `${this.endpoint}/${deviationId}/assign`,
      { user_id: userId }
    ) as Observable<Deviation>;
  }

  /**
   * Close deviation
   */
  closeDeviation(deviationId: number): Observable<Deviation> {
    return this.updateDeviationStatus(deviationId, 'Closed');
  }

  /**
   * Delete deviation
   */
  deleteDeviation(deviationId: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.endpoint}/${deviationId}`
    ) as Observable<{ deleted: boolean }>;
  }

  /**
   * Get open deviations for user
   */
  getOpenDeviationsForUser(
    userId: number,
    page: number = 1
  ): Observable<DeviationListResponse> {
    return this.listDeviations(page, 10, undefined, 'Open');
  }

  /**
   * Get deviations by status
   */
  getDeviationsByStatus(
    status: 'Open' | 'In Progress' | 'Closed',
    page: number = 1
  ): Observable<DeviationListResponse> {
    return this.listDeviations(page, 10, undefined, status);
  }

  /**
   * Get deviations by severity
   */
  getDeviationsBySeverity(
    severity: 'Low' | 'Medium' | 'High' | 'Critical',
    page: number = 1
  ): Observable<DeviationListResponse> {
    return this.listDeviations(page, 10, undefined, undefined, severity);
  }
}
