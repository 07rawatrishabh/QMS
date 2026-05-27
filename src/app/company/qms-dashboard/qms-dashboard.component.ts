import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../service/api.service';

@Component({
  selector: 'app-qms-dashboard',
  templateUrl: './qms-dashboard.component.html',
  styleUrl: './qms-dashboard.component.scss'
})
export class QmsDashboardComponent implements OnInit {
  stats: any = {};
  brandName = 'TrustTags-QMS';

  tiles = [
    { label: 'Active Processes', key: 'processes', icon: 'settings_suggest', color: 'linear-gradient(135deg, #5d2cb4, #7b61ff)', route: '/qms/processes' },
    { label: 'Open Changes', key: 'openChanges', icon: 'edit_note', color: 'linear-gradient(135deg, #8226f5, #e625ea)', route: '/qms/changes' },
    { label: 'Open Deviations', key: 'openDeviations', icon: 'warning', color: 'linear-gradient(135deg, #f43f5e, #fb7185)', route: '/qms/deviations' },
    { label: 'Open CAPAs', key: 'openCapas', icon: 'healing', color: 'linear-gradient(135deg, #9333ea, #d946ef)', route: '/qms/capas' },
    { label: 'Scheduled Trainings', key: 'scheduledTrainings', icon: 'school', color: 'linear-gradient(135deg, #2563eb, #7c3aed)', route: '/qms/trainings' },
    { label: 'Open Risks', key: 'openRisks', icon: 'security', color: 'linear-gradient(135deg, #0f766e, #14b8a6)', route: '/qms/risks' },
    { label: 'Planned Audits', key: 'plannedAudits', icon: 'checklist', color: 'linear-gradient(135deg, #475569, #7b61ff)', route: '/qms/audits' },
    { label: 'Open Complaints', key: 'openComplaints', icon: 'report_problem', color: 'linear-gradient(135deg, #be185d, #e879f9)', route: '/qms/complaints' },
    { label: 'Approved Suppliers', key: 'approvedSuppliers', icon: 'inventory_2', color: 'linear-gradient(135deg, #0f766e, #22c55e)', route: '/suppliers' },
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<any>('dashboard').subscribe(
      data => {
        console.log('Dashboard data:', data);
        this.stats = data;
      },
      error => console.error('Dashboard error:', error)
    );

    this.api.getFromRoot<any>('suppliers/esign').subscribe(
      response => {
        const suppliers = response?.data ?? response?.body?.data ?? response?.items ?? response ?? [];
        this.stats = {
          ...this.stats,
          approvedSuppliers: Array.isArray(suppliers) ? suppliers.length : 0,
        };
      },
      error => console.error('Suppliers count error:', error)
    );
  }
}
