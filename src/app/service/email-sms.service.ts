import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface EmailSms {
  id?: number;
  ems_id: string;
  event_name: string;
  module: string;
  channel: string;
  recipient_group: string;
  trigger_condition: string;
  status: string;
  priority: string;
  template: string;
  regulatory_reference?: string;
  frequency?: string;
  approval_required?: boolean;
  auto_attach?: string;
  attachment_name?: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmailSmsService {
  private apiUrl = `${environment.apiURL}email-sms`; // Adjust based on actual backend

  constructor(private http: HttpClient) { }

  getNotifications(params: any): Observable<{ items: EmailSms[], total: number }> {
    // return this.http.get<{ items: EmailSms[], total: number }>(this.apiUrl, { params });
    
    // Mocking for now to avoid errors if backend not ready
    const mockItems: EmailSms[] = [
      { id: 1, ems_id: 'EMS-001', event_name: 'Deviation Created', module: 'Deviation', channel: 'Both', recipient_group: 'QA Head', trigger_condition: 'On Create', status: 'Active', priority: 'High', template: 'New deviation [ID] has been created.' },
      { id: 2, ems_id: 'EMS-002', event_name: 'CAPA Overdue', module: 'CAPA', channel: 'Email', recipient_group: 'Production Head', trigger_condition: 'On Overdue', status: 'Active', priority: 'Critical', template: 'CAPA [ID] is overdue.' },
    ];
    return of({ items: mockItems, total: 2 });
  }

  getNotification(id: number): Observable<EmailSms> {
    // return this.http.get<EmailSms>(`${this.apiUrl}/${id}`);
    return of({ id, ems_id: 'EMS-001', event_name: 'Deviation Created', module: 'Deviation', channel: 'Both', recipient_group: 'QA Head', trigger_condition: 'On Create', status: 'Active', priority: 'High', template: 'New deviation [ID] has been created.' });
  }

  save(data: EmailSms): Observable<any> {
    if (data.id) {
      return this.http.put(`${this.apiUrl}/${data.id}`, data);
    }
    return this.http.post(this.apiUrl, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
