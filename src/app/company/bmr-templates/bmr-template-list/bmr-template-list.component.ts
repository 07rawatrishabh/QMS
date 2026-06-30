import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../service/auth.service';
import { BmrTemplateService } from '../../../service/bmr-template.service';

@Component({
  selector: 'app-bmr-template-list',
  templateUrl: './bmr-template-list.component.html',
  styleUrl: './bmr-template-list.component.scss'
})
export class BmrTemplateListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter: 'Active' | 'Inactive' | '' = '';

  constructor(
    private templateService: BmrTemplateService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    
    this.templateService.list(params).subscribe((r) => {
      this.items = r.items;
      this.total = r.total;
    });
  }

  onSearch() {
    this.page = 1;
    this.load();
  }

  onPage(e: { pageIndex: number; pageSize: number }) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
  }

  view(id: number) {
    this.router.navigate(['/qms/bmr-templates', id]);
  }

  edit(id: number) {
    this.router.navigate(['/qms/bmr-templates', id, 'edit']);
  }

  del(id: number) {
    if (!confirm('Are you sure you want to delete this template?')) return;
    this.templateService.delete(id).subscribe({
      next: () => {
        this.snack.open('Template deleted', '', { duration: 2000 });
        this.load();
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error deleting template', '', { duration: 3000 });
      }
    });
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
}
