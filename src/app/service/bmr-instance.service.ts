import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class BmrInstanceService {
  constructor(private api: ApiService) {}

  list(params?: any): Observable<any> {
    return this.api.get('bmr-instances', params);
  }

  getById(id: number): Observable<any> {
    return this.api.get(`bmr-instances/${id}`);
  }

  getRuntime(id: number): Observable<any> {
    return this.api.get(`bmr-instances/${id}/runtime`);
  }

  createFromMbr(data: { mbr_id: number; batch_no: string; batch_size: number; product_id?: string; recipe_id?: string }): Observable<any> {
    return this.api.post('bmr-instances/create-from-mbr', data);
  }

  saveStepData(bmrId: number, stepInstanceId: number, data: any): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/steps/${stepInstanceId}/save`, data);
  }

  submitStep(bmrId: number, stepInstanceId: number): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/steps/${stepInstanceId}/submit`, {});
  }

  addSignature(bmrId: number, data: { signature_type: string; comments?: string; step_instance_id?: number }): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/sign`, data);
  }

  complete(bmrId: number): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/complete`, {});
  }

  getAuditTrail(bmrId: number): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/audit-trail`);
  }

  getDispensing(bmrId: number): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/dispensing`);
  }

  saveDispensing(bmrId: number, rows: any[]): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/dispensing`, { rows });
  }

  getEquipmentCleaning(bmrId: number): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/equipment-cleaning`);
  }

  saveEquipmentCleaning(bmrId: number, entries: any[]): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/equipment-cleaning`, { entries });
  }

  getLineClearance(bmrId: number): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/line-clearance`);
  }

  saveLineClearance(bmrId: number, data: any): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/line-clearance`, data);
  }

  getIpc(bmrId: number): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/ipc`);
  }

  saveIpc(bmrId: number, data: any): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/ipc`, data);
  }

  getYield(bmrId: number): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/yield`);
  }

  saveYield(bmrId: number, data: any): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/yield`, data);
  }

  getProcessLog(bmrId: number, type: string): Observable<any> {
    return this.api.get(`bmr-instances/${bmrId}/process-log/${type}`);
  }

  saveProcessLog(bmrId: number, type: string, data: any): Observable<any> {
    return this.api.post(`bmr-instances/${bmrId}/process-log/${type}`, data);
  }
}
