import { Component, OnInit } from '@angular/core';
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-sop-history',
  templateUrl: './sop-history.component.html',
  styleUrls: ['./sop-history.component.css']
})
export class SopHistoryComponent implements OnInit {
  loader = false;
  searchText = '';
  order = 'created_on';
  reverse = true;
  p: any;
  currentLimit: any;
  pageLimits: any;
  sopList: any[] = [];
  roleId: any;

  constructor(
    private apiService: ApiService,
    private globals: Globals,
    private localStorageService: LocalService,
    private router: Router,
    private route: ActivatedRoute,
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.roleId = localData ? Number(localData['role_id']) : undefined;

    this.getSopHistory();
  }

  setOrder(value: string) {
    if (this.order === value) this.reverse = !this.reverse;
    this.order = value;
  }

  getSopHistory(): void {
    this.loader = true;
    this.route.paramMap.subscribe((params) => {
      const sopId = params.get('id');
      if (sopId) {
        this.apiService.get(`api/v1/sops/${sopId}/history`, true).subscribe(
          (res: any) => {
            const rawData = res?.body?.data || [];
            this.sopList = rawData.map((item: any) => ({
              id:                  item.id,
              sop_number:          item.sop_number,
              title:               item.title,
              version_number:      item.version_number,
              status:              item.status,
              department_name:     item.department_name || '-',
              prepared_by_name:    item.prepared_by_name || '-',
              reviewed_by_name:    item.reviewed_by_name || '-',
              approved_by_name:    item.approved_by_name || '-',
              effective_date:      item.effective_date,
              review_date:         item.review_date,
              esign_status:        item.esign_status,
              created_on:          item.created_on,
              created_by:          item.created_by || '-',
            }));
            this.loader = false;
          },
          () => {
            this.toastr.error('Error fetching SOP history');
            this.loader = false;
          }
        );
      } else {
        this.toastr.warning('No SOP ID found in route');
        this.loader = false;
      }
    });
  }

  esignLabel(status: number): string {
    if (status === 2) return 'Approved';
    if (status === 3) return 'Rejected';
    return 'Pending';
  }

  esignClass(status: number): string {
    if (status === 2) return 'badge-success';
    if (status === 3) return 'badge-danger';
    return 'badge-warning';
  }
}
