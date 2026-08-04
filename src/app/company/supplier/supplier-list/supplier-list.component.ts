import { Component, OnInit } from '@angular/core';


import { ENDPOINTS } from 'src/app/common/endpoints';
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import * as moment from "moment";
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { GLOBAL_CONSTANT } from 'src/globalConstant';

@Component({
  selector: 'app-supplier-list',
  templateUrl: './supplier-list.component.html',
  styleUrls: ['./supplier-list.component.css']
})
export class SupplierListComponent implements OnInit {
  start: any = null;
  end: any = null;
  isChecked: any
  loader = false;

  searchText = "";
  order: string = "updatedAt";
  reverse: boolean = false;
  p;
  currentLimit;
  pageLimits;

  dropdownSettingsLimit = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedLimit: any[] = [];

  supplierList: any[] = [];
  validatorChecked: string;
  selectedSupplier: any;
  currentEvent: any;
  roleId: any;

  permittedModulesList: any;
  moduleIds: any;
  useMockData = true; // Toggle for mock API
  result: any[];
  localData: any;
  createAccess: any;

  constructor(
    private apiService: ApiService,
    private globals: Globals,

    private localStorageService: LocalService,
    private router: Router,
    private toastr: ToastrService,
    private formBuilder: FormBuilder
  ) {
    //  this.localData = this.localStorageService.getJsonValue(environment.typeDouble)
    const localData = this.localStorageService.getJsonValue(
      environment.typeDouble
    );
    this.roleId = localData ? Number(localData["role_id"]) : 1;
    this.localData = localData
    console.log(this.localData, "local")
  }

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

    this.start = moment(new Date()).subtract(7, "days").format("YYYY-MM-DD");
    this.end = moment(new Date()).format("YYYY-MM-DD");
    this.getEsignAccessModules();
    this.getSuppliers();
  }

  setOrder(value: string) {
    if (this.order === value) this.reverse = !this.reverse;
    this.order = value;
  }

  getSuppliers(): void {
    this.loader = true;

    const startDate = moment(this.start, "YYYY-MM-DD");
    const endDate = moment(this.end, "YYYY-MM-DD").add(1, 'day');
    const dateDifference = endDate.diff(startDate, 'days');

    if (dateDifference < 0) {
      this.loader = false;
      this.toastr.error("Start date cannot be greater than end date");
      return;
    }

    if (dateDifference > 8) {
      this.toastr.error("Select 7 days only");
      this.loader = false;
      return;
    }

    this.apiService.get(`suppliers/esign`, true).subscribe(
      (res: any) => {
        const rawData = res?.body?.data || res?.body || [];
        this.createAccess = res.body.createAccess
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
          esign_status: supplier.esign_status,
          history_id: supplier.history_id,
          pending_esign: supplier.pending_esign,
          pendingesignId: supplier.pendingesignId
        }));

        this.loader = false;
      },
      (err) => {
        this.toastr.error("Error fetching supplier data");
        this.loader = false;
      }
    );
  }

  editSupplier(supplier: any) {
    this.router.navigate(['/supplier/update', supplier.id], { state: { data: supplier } });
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

  history(id: string) {
    console.log("yogesh")
    this.router.navigate(['/suppliers/history/', id])
  }

  FilterApproverData(data) {
    if (data == 'Pending') {
      this.result = this.supplierList.filter(data => data.esign_status == 1 || data.esign_status == null)
    }
    else if (data == 'Approved') {
      this.result = this.supplierList.filter(data => data.esign_status == 2)
    }
    else {
      this.result = this.supplierList
    }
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
  /// e-sgin


  signData: any = null;
  processId: any = null;

  getPendingSignatureDetails(process_id) {
    console.log("<<<<<<<<>>>>>>>>>>>>>>", this.processId)
    if (this.processId) {
      process_id = this.processId
    }
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.SUPPLIER_MASTER,
      process_id: process_id
    }
  }
  onModalClosed(e) {
    console.log(e)
    this.signData = null
    this.getSuppliers()
  }


  userName = '';
  Incharge: any = 'Approver';
  submittedd = false;
  currentTab = 0;
  eSignForm: FormGroup;
  get ff() {
    return this.eSignForm.controls;
  }

  esignReset() {
    this.eSignForm = this.formBuilder.group({
      userEmail: ["", Validators.required],
      userPassword: ["", Validators.required],
      // approverEmail: ["", Validators.required],
      // approverPassword: ["", Validators.required]
    });
  }
  openESignForm() {
    if (this.result.length > 0) {
      $('#open_e_sign').click();
    }
    else {
      this.toastr.error("No data to export")
    }
  }
  closeESignForm() {
    $('#close_e_sign').click();
  }
  changeTab(tab) {
    this.currentTab = tab
  }



  // esign dynamic
  getEsignAccessModules() {

    this.apiService.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        this.permittedModulesList = response.body.data;
        this.moduleIds = this.permittedModulesList.map((m: any) => m.id);
      }
    }, error => {
      console.error(error);
    });
  }
  hasEsignModule(...ids: number[]): Boolean {

    if (!this.moduleIds) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }

  onLimitSelect(item: any) {
    this.currentLimit = item.id;
    this.p = 1;
  }
}
