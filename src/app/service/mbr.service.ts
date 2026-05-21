import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class MbrService {
  constructor(private api: ApiService) {}

  // ── Master ──────────────────────────────────────────────────────────────
  list(params?: any): Observable<any> {
    return this.api.get('mbr', params);
  }

  getById(id: number): Observable<any> {
    return this.api.get(`mbr/${id}`);
  }

  create(data: any): Observable<any> {
    return this.api.post('mbr', data);
  }

  update(id: number, data: any): Observable<any> {
    return this.api.put(`mbr/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.api.delete(`mbr/${id}`);
  }

  // ── Lifecycle ───────────────────────────────────────────────────────────
  submitForApproval(id: number): Observable<any> {
    return this.api.post(`mbr/${id}/submit-for-approval`, {});
  }

  approve(id: number, comments: string): Observable<any> {
    return this.api.post(`mbr/${id}/approve`, { comments });
  }

  reject(id: number, comments: string): Observable<any> {
    return this.api.post(`mbr/${id}/reject`, { comments });
  }

  cloneVersion(id: number): Observable<any> {
    return this.api.post(`mbr/${id}/clone-version`, {});
  }

  preview(id: number): Observable<any> {
    return this.api.get(`mbr/${id}/preview`);
  }

  // ── Operations ──────────────────────────────────────────────────────────
  listOperations(mbrId: number): Observable<any> {
    return this.api.get(`mbr/${mbrId}/operations`);
  }

  createOperation(mbrId: number, data: any): Observable<any> {
    return this.api.post(`mbr/${mbrId}/operations`, data);
  }

  updateOperation(mbrId: number, opId: number, data: any): Observable<any> {
    return this.api.put(`mbr/${mbrId}/operations/${opId}`, data);
  }

  deleteOperation(mbrId: number, opId: number): Observable<any> {
    return this.api.delete(`mbr/${mbrId}/operations/${opId}`);
  }

  // ── Steps ───────────────────────────────────────────────────────────────
  listSteps(operationId: number): Observable<any> {
    return this.api.get(`mbr/operations/${operationId}/steps`);
  }

  createStep(operationId: number, data: any): Observable<any> {
    return this.api.post(`mbr/operations/${operationId}/steps`, data);
  }

  updateStep(operationId: number, stepId: number, data: any): Observable<any> {
    return this.api.put(`mbr/operations/${operationId}/steps/${stepId}`, data);
  }

  deleteStep(operationId: number, stepId: number): Observable<any> {
    return this.api.delete(`mbr/operations/${operationId}/steps/${stepId}`);
  }

  // ── Fields ──────────────────────────────────────────────────────────────
  listFields(stepId: number): Observable<any> {
    return this.api.get(`mbr/steps/${stepId}/fields`);
  }

  createField(stepId: number, data: any): Observable<any> {
    return this.api.post(`mbr/steps/${stepId}/fields`, data);
  }

  updateField(stepId: number, fieldId: number, data: any): Observable<any> {
    return this.api.put(`mbr/steps/${stepId}/fields/${fieldId}`, data);
  }

  deleteField(stepId: number, fieldId: number): Observable<any> {
    return this.api.delete(`mbr/steps/${stepId}/fields/${fieldId}`);
  }

  // ── Checklist items ─────────────────────────────────────────────────────
  listChecklistItems(stepId: number): Observable<any> {
    return this.api.get(`mbr/steps/${stepId}/checklist-items`);
  }

  createChecklistItem(stepId: number, data: any): Observable<any> {
    return this.api.post(`mbr/steps/${stepId}/checklist-items`, data);
  }

  updateChecklistItem(stepId: number, itemId: number, data: any): Observable<any> {
    return this.api.put(`mbr/steps/${stepId}/checklist-items/${itemId}`, data);
  }

  deleteChecklistItem(stepId: number, itemId: number): Observable<any> {
    return this.api.delete(`mbr/steps/${stepId}/checklist-items/${itemId}`);
  }

  // ── Tables ──────────────────────────────────────────────────────────────
  listTables(stepId: number): Observable<any> {
    return this.api.get(`mbr/steps/${stepId}/tables`);
  }

  createTable(stepId: number, data: any): Observable<any> {
    return this.api.post(`mbr/steps/${stepId}/tables`, data);
  }

  deleteTable(stepId: number, tableId: number): Observable<any> {
    return this.api.delete(`mbr/steps/${stepId}/tables/${tableId}`);
  }

  // ── Process builder ─────────────────────────────────────────────────────
  getProcessBuilder(mbrId: number): Observable<any> {
    return this.api.get(`mbr/${mbrId}/process-builder`);
  }

  saveProcessBuilder(mbrId: number, data: any): Observable<any> {
    return this.api.put(`mbr/${mbrId}/process-builder`, data);
  }
}
