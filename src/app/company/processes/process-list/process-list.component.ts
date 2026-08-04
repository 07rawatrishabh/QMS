import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService, PagedResult } from '../../../service/api.service';
import { Process } from '../../../models';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-process-list',
  templateUrl: './process-list.component.html',
  styleUrls: ['./process-list.component.css']
})
export class ProcessListComponent implements OnInit {
  items: Process[] = [];
  total = 0;
  page = 1;
  pageSize = 10;

  search = '';
  statusFilter = '';
  typeFilter = '';
  riskFilter = '';

  processTypes = [
    'Dispensing', 'Granulation (Wet)', 'Granulation (Dry)', 'Blending / Mixing',
    'Compression', 'Coating (Film)', 'Coating (Sugar)', 'Encapsulation',
    'Filling (Liquid)', 'Filling (Powder)', 'Sterilization', 'Lyophilization',
    'Filtration', 'Inspection', 'Primary Packaging', 'Secondary Packaging',
    'Labelling', 'QC Sampling', 'Cleaning', 'Other'
  ];

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() { this.load(); }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    if (this.typeFilter) params.process_type = this.typeFilter;
    if (this.riskFilter) params.risk_level = this.riskFilter;

    this.api.get<PagedResult<Process>>('processes', params).subscribe(res => {
      this.items = res.items;
      this.total = res.total;
    });
  }

  onSearch() { this.page = 1; this.load(); }

  onPage(event: any) {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.load();
  }

  approve(id: number) {
    this.api.postAction(`processes/${id}/approve`).subscribe({
      next: () => { this.snack.open('Process approved', '', { duration: 2000 }); this.load(); },
    });
  }

  obsolete(id: number) {
    if (!confirm('Mark this process as Obsolete?')) return;
    this.api.postAction(`processes/${id}/obsolete`).subscribe({
      next: () => { this.snack.open('Marked as Obsolete', '', { duration: 2000 }); this.load(); },
    });
  }

  del(id: number) {
    if (!confirm('Delete this process?')) return;
    this.api.delete(`processes/${id}`).subscribe({
      next: () => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); },
    });
  }

  getRiskClass(risk: string) {
    switch (risk) {
      case 'Critical': return 'badge-danger';
      case 'Major':    return 'badge-warning';
      case 'Minor':    return 'badge-info';
      default:         return 'badge-secondary';
    }
  }
}
