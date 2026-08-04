import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { CompanyService } from '../../service/company.service';
import * as XLSX from 'xlsx'
import * as $ from "jquery";

@Component({
  selector: 'app-erp-sync-report',
  templateUrl: './erp-sync-report.component.html',
  styleUrls: ['./erp-sync-report.component.css']
})
export class ErpSyncReportComponent implements OnInit {
  registerForm: FormGroup;
  submitted = false;
  loader = false;
  listPO: any = [];
  roleId: any;
  localData: any;
  locationCode: any;
  locationId: any;
  dropdownSettings: any;
  dropdownList: any;
  isNewBatch = false;
  locations: any = [];
  dropdownListLocations: any;
  currentLocation: any;
  transactionTypes: any = [
    { id: 1, name: 'PO Received' },
    { id: 2, name: 'PO Sent' },
  ]

  transactionTypeSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedTransactionType: any[] = [];

  exportTypes = [
    { id: '1', name: 'UID' },
    { id: '2', name: 'Qty' }
  ];
  exportTypeSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedExportType: any[] = [];
  constructor(
    private globals: Globals,
    public companyService: CompanyService,
    private router: Router,
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    // private datePipe: DatePipe,
    private toastr: ToastrService,
    private localStorageService: LocalService
  ) {

    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.roleId = this.localData ? Number(this.localData["role_id"]) : undefined;

    this.locationCode = this.localData ? this.localData["location_code"] : undefined;
    this.locationId = this.localData ? this.localData["location_id"] : "";

    if (!this.locationId) {
      this.locationId = ''
    }

  }

  ngOnInit() {
    this.dropdownSettings = {
      idField: 'item_id',
      textField: 'item_text',
      singleSelection: true,
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };

    this.registerForm = this.formBuilder.group({
      transactionType: ["", [Validators.required]],
      fromDate: ["", [Validators.required]],
      toDate: ["", [Validators.required]],
      locationId: ['', Validators.required],
      productId: ["",],
      poId: ["",],
      batchId: [""],
      packagingLevel: [""],
      exportType: ["", Validators.required]

    });

    this.getLocations();
  }

  get f() {
    return this.registerForm.controls;
  }

  onRegisterFormReset() {
    this.submitted = false;
    this.isNewBatch = false;
    this.registerForm.reset();
    setTimeout(() => {
      this.registerForm.patchValue({
        locationCode: this.locationCode,
        locationId: this.locationId
      })
    }, 1);
  }

  async getLocations() {
    await this.apiService.get(ENDPOINTS.location.getLocations, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          data[i].item_id = data[i].id;
          data[i].item_text = data[i].unique_name;
          this.locations.push(data[i]);
        }
        console.log("locations->", this.locations);
      }
      this.locations.sort((a, b) => a.item_text.localeCompare(b.item_text));

      this.dropdownListLocations = this.locations;
    });
  }

  locationChanged(e) {
    console.log("---------------id", e.target.value);
    if (e.target.value) {

      this.currentLocation = this.locations.find(obj => obj.id == e.target.value);
      console.log("current loction", e.target.value, this.currentLocation);
      this.registerForm.patchValue({
        locationCode: this.currentLocation.unique_name
      })
    }
  }

  exportReport() {
    this.submitted = true;
    if (this.registerForm.invalid) {
      return;
    }
    this.loader = true;

    console.log("this.registerform ", this.registerForm.value.locationId[0].item_id);

    let obj = {
      transactionType: this.registerForm.value.transactionType,
      fromDate: this.registerForm.value.fromDate,
      toDate: this.registerForm.value.toDate,
      locationId: this.registerForm.value.locationId[0]?.item_id,
      productId: this.registerForm.value.productId[0]?.item_id,
      poId: this.registerForm.value.poId[0]?.item_id,
      batchId: this.registerForm.value.batchId[0]?.item_id,
      packagingLevel: this.registerForm.value.packagingLevel,
      exportType: this.registerForm.value.exportType
    }

    console.log("sending obj", obj);


    this.apiService.post(ENDPOINTS.report.downloadErpSyncReport, obj, true).subscribe(
      (response: any) => {
        this.loader = false;
        if (response.status == 200 && response.body.success == 1) {
          let data = response.body.data
          if (data.length > 0) {
            let fileName = response.body.fileName;

            const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
            ws['!cols'] = [{ width: 20 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
            const wb: XLSX.WorkBook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
            XLSX.writeFile(wb, fileName);
          }
        } else {
          this.toastr.error(response.body.message);
        }
      },

      (err) => {
        this.loader = false;
        this.toastr.error("Error due to server issue!");
      }
    );
  }

  changeTransaction(e) {

  }

  onTransactionTypeSelect(item: any) {
    this.changeTransaction(item);
  }

}
