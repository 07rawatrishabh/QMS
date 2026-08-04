import { Component, OnInit } from '@angular/core';


import { ENDPOINTS } from 'src/app/common/endpoints';
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import * as moment from "moment";

@Component({
  selector: 'app-supplier-history',
  templateUrl: './supplier-history.component.html',
  styleUrls: ['./supplier-history.component.css']
})
export class SupplierHistoryComponent implements OnInit {
  start: any = null;
  end: any = null;
  loader = false;

  searchText = "";
  order: string = "updatedAt";
  reverse: boolean = true;
  p;
  currentLimit;
  pageLimits;

  supplierList: any[] = [];
  validatorChecked: string;
  selectedSupplier: any;
  currentEvent: any;
  roleId: any;

  useMockData = true; // Toggle for mock API

  dropdownSettingsLimit = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedLimit: any[] = [];

  constructor(
    private apiService: ApiService,
    private globals: Globals,

    private localStorageService: LocalService,
    private router: Router,
    private route: ActivatedRoute,
    // private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    if (this.pageLimits && this.pageLimits.length > 0) {
      const selected = this.pageLimits.find((limit: any) => limit.id == this.currentLimit);
      if (selected) {
        this.selectedLimit = [selected];
      } else {
        this.selectedLimit = [this.pageLimits[0]];
      }
    }

    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.roleId = localData ? Number(localData["role_id"]) : undefined;

    // this.start = moment(new Date()).subtract(7, "days").format("YYYY-MM-DD");
    // this.end = moment(new Date()).format("YYYY-MM-DD");

    this.getSuppliers();
  }

  setOrder(value: string) {

    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }

  getSuppliers(): void {
    this.loader = true;

    // const startDate = moment(this.start, "YYYY-MM-DD");
    // const endDate = moment(this.end, "YYYY-MM-DD").add(1, 'day');
    // const dateDifference = endDate.diff(startDate, 'days');

    // if (dateDifference < 0) {
    //   this.loader = false;
    //   this.toastr.error("Start date cannot be greater than end date");
    //   return;
    // }

    // if (dateDifference > 8) {
    //   this.toastr.error("Select 7 days only");
    //   this.loader = false;
    //   return;
    // }
    this.loader = true;

    this.route.paramMap.subscribe((params) => {
      const supplierId = params.get('id'); // use correct variable name

      if (supplierId) {
        this.apiService.get(`suppliers/history/${supplierId}`, false).subscribe(
          (res: any) => {
            const rawData = res?.body?.data || res?.body || [];

            this.supplierList = rawData.map((supplier: any) => ({
              id: supplier.id,
              supplier_id: supplier.supplier_id,
              name: supplier.name,
              contact_no: supplier.contact_no,
              country: supplier.country || '',
              state: supplier.state || '',
              district: supplier.district || '',
              taluka: supplier.taluka || '',
              city: supplier.city || '', address: supplier.address || '',
              createdAt: supplier.createdAt,
              updatedAt: supplier.updatedAt,
              created_by: supplier.created_by_user,
              updated_by: supplier.updated_by_user
            }));

            this.loader = false;
          },
          (err) => {
            this.toastr.error('Error fetching supplier data');
            this.loader = false;
          }
        );
      } else {
        this.toastr.warning('No supplier ID found in route');
        this.loader = false;
      }
    });

  }



  onClickSwitch(validator: string, event: any, supplier: any) {
    this.validatorChecked = validator;
    this.currentEvent = event;
    this.selectedSupplier = supplier;
  }

  onCloseAllowSync() {
    this.currentEvent.target.checked = !this.currentEvent.target.checked;
    this.selectedSupplier = null;
  }

  handleAllowSync() {
    this.loader = true;

    if (this.useMockData) {
      setTimeout(() => {
        this.loader = false;

        const index = this.supplierList.findIndex(s => s.id === this.selectedSupplier.id);
        if (index !== -1) {
          this.supplierList[index].supplier_status = this.selectedSupplier.supplier_status;
        }

        document.getElementById('closeAllowSync')?.click();
        this.toastr.success(`${this.validatorChecked} updated successfully`);
      }, 1000);
    } else {
      this.apiService
        .put(`${ENDPOINTS.customer.updateValidator}/${this.selectedSupplier.id}`, this.selectedSupplier, true)
        .subscribe(
          (response: any) => {
            this.loader = false;
            if (response.status === 200 && response.body.success === 1) {
              this.getSuppliers();
              document.getElementById('closeAllowSync')?.click();
              this.toastr.success(`${this.validatorChecked} updated successfully`);
            } else {
              this.toastr.error("Error in validator update");
            }
          },
          error => {
            console.error(error);
            this.loader = false;
            this.toastr.error("Error in validator update");
          }
        );
    }
  }

  onLimitSelect(item: any) {
    this.currentLimit = item.id;
    this.p = 1;
  }
}
