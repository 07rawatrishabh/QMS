import { Component, OnInit } from '@angular/core';

import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { CompanyService } from '../../service/company.service';
import * as XLSX from 'xlsx'

@Component({
  selector: 'app-transaction-report',
  templateUrl: './transaction-report.component.html',
  styleUrls: ['./transaction-report.component.css']
})
export class TransactionReportComponent implements OnInit {
  defaultExportType = '2';
  registerForm: FormGroup;
  submitted = false;
  loader = false;
  public skus: any = [
    // { item_id: 1, item_text: "4", shelf_life: 4 },
    // { item_id: 2, item_text: "6", shelf_life: 6 },
    // { item_id: 3, item_text: "12", shelf_life: 12 },
    // { item_id: 4, item_text: "18", shelf_life: 18 }
  ];

  transactionTypes: any = [
    { id: 1, name: 'Code Generation' },
    // { id: 2, name: 'Mapping' },
    { id: 3, name: 'Non QR-to-QR' },
    // { id: 4, name: 'Replace Codes' },
  ]

  isNonQr: boolean = false;
  isReplace: boolean = false;
  searchText = "";
  sortedCollection: any[];
  order: string = "result.id";
  reverse: boolean = false;
  result: any = [];
  p;
  currentLimit;
  pageLimits;

  dropdownSettings;
  dropdownSettingsMultiLocation;
  dropdownList;
  currentItem: any;


  listBatches: any = [];
  dropdownListBatch;
  currentBatch;

  dropdownListPO;
  listPO: any = [];
  currentPO;

  dropdownListLocations;
  locations: any = [];
  currentLocation: any;


  numberOnly(event): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }
  transactionTypeDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedTransactionTypeItems: any[] = [];

  packagingLevelDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedPackagingLevelItems: any[] = [];
  packagingLevels: any = [
    { id: 1, name: 'Level 1' },
    { id: 2, name: 'Level 2' },
    { id: 3, name: 'Level 3' }
  ];

  exportTypeDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };
  selectedExportTypeItems: any[] = [];
  exportTypes: any = [
    { id: 1, name: 'PDF' },
    { id: 2, name: 'Excel' }
  ];

  locationCode;
  locationId;
  roleId;
  localData;
  isNewBatch = false;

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
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.dropdownSettings = {
      idField: 'item_id',
      textField: 'item_text',
      singleSelection: true,
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };

    this.dropdownSettingsMultiLocation = {
      idField: 'item_id',
      textField: 'item_text',
      allowSearchFilter: true,
      itemsShowLimit: 3,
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

    this.getSkuData();

    this.getLocations()

  }

  get f() {
    return this.registerForm.controls;
  }

  onRegisterFormReset() {
    this.submitted = false;
    this.isNewBatch = false;
    this.registerForm.reset();
    this.isNonQr = false;
    setTimeout(() => {
      this.registerForm.patchValue({
        locationCode: this.locationCode,
        locationId: this.locationId,
        exportType: [this.exportTypes.find(x => x.id == 2)]
      })
    }, 1);
  }

  async getSkuData() {
    await this.apiService.get(ENDPOINTS.product.list, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          // let sku = data[i].sku;
          data[i].item_id = data[i].id;
          data[i].item_text = data[i].name + ` (${data[i].sku})`;
          this.skus.push(data[i]);
        }
        console.log("skus->", this.dropdownList);
      }
      this.skus.sort((a, b) => a.item_text.localeCompare(b.item_text));
      this.dropdownList = this.skus;
    });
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

  exportReport() {
    console.log("this.registerform ", this.registerForm.value.locationId);
    let tTypeVal = this.registerForm.value.transactionType;
    let tTypeId = Array.isArray(tTypeVal) ? tTypeVal[0]?.id : tTypeVal;

    let eTypeVal = this.registerForm.value.exportType;
    let eTypeId = Array.isArray(eTypeVal) ? eTypeVal[0]?.id : eTypeVal;

    if (this.registerForm.value.locationId.length > 1 && tTypeId == 3 && eTypeId == 3) {
      this.toastr.error("You are allowed to select only one location for UID parent report");
      return;
    }
    this.submitted = true;
    if (this.registerForm.invalid) {
      return;
    }
    this.loader = true;


    let obj = {
      transactionType: tTypeId,
      fromDate: this.registerForm.value.fromDate,
      toDate: this.registerForm.value.toDate,
      locationId: this.registerForm.value.locationId,
      productId: this.registerForm.value.productId[0]?.item_id,
      poId: this.registerForm.value.poId[0]?.item_id,
      batchId: this.registerForm.value.batchId[0]?.item_id,
      packagingLevel: this.registerForm.value.packagingLevel[0]?.id,
      exportType: eTypeId
    }

    console.log("sending obj", obj);


    this.apiService.post(ENDPOINTS.report.downloadReport, obj, true).subscribe(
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

  async getProductBatches() {
    this.listBatches = [];
    this.dropdownListBatch = [];
    this.currentBatch = null;
    await this.apiService.get(`${ENDPOINTS.batch.listByProductId}/${this.currentItem.item_id}`, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          data[i].item_id = data[i].id;
          data[i].item_text = data[i].batch_no
          this.listBatches.push(data[i]);
        }
        console.log("skus->", this.dropdownListBatch);
      }
      this.listBatches.sort((a, b) => a.item_text.localeCompare(b.item_text));
      this.dropdownListBatch = this.listBatches;
    });
  }

  itemChanged(id) {
    this.isNewBatch = false;
    this.currentItem = this.skus.find(obj => obj.item_id == id);
    console.log("current Item", id, this.currentItem);

    this.getProductionOrders();
    this.getProductBatches()

    this.registerForm.patchValue({
      poId: '',
      batchId: ''
    })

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

  batchValueChange() {
    console.log("cahanged");
    this.isNewBatch = false;
    this.registerForm.patchValue({
      mfgDate: '',
      caseMRP: '',
      expDate: ''
    })
  }

  async getProductionOrders() {

    console.log("--------------current SKU::", this.currentItem);

    this.listPO = [];
    this.dropdownListPO = []
    await this.apiService.get(`${ENDPOINTS.productionOrder.listByProductIdForReport}/${this.currentItem.item_id}`, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          data[i].item_id = data[i].id;
          data[i].item_text = data[i].po_number
          this.listPO.push(data[i]);
        }
        console.log("skus->", this.dropdownListPO);
      }
      this.listPO.sort((a, b) => a.item_text.localeCompare(b.item_text));
      this.dropdownListPO = this.listPO;
    });
  }


  poChanged(id) {
    this.currentPO = this.listPO.find(obj => obj.item_id == id);
    console.log("----Current PO::", this.currentPO);
  }

  batchSelected(id) {
    console.log("----id", id);
    this.currentBatch = this.listBatches.find(obj => obj.item_id == id);
    console.log("this.batch", this.currentBatch);
  }

  onChangeLevel() {
  }


  changeTransaction(e) {
    let val = e.target.value;
    if (!val) {
      const formVal = this.registerForm.value.transactionType;
      val = Array.isArray(formVal) && formVal.length > 0 ? formVal[0].id : formVal;
    }

    if (val == 3) {
      this.isNonQr = true;
    } else {
      this.isNonQr = false;
    }
    this.registerForm.patchValue({
      // exportType: ''
    })
    if (val == 4) {
      this.isReplace = true;
    } else {
      this.isReplace = false;
    }
  }

  onTransactionTypeSelect(item: any) {
    const event = { target: { value: item.id } };
    this.changeTransaction(event);
  }

  onTransactionTypeDeSelect(item: any) {
    const event = { target: { value: '' } };
    this.changeTransaction(event);
  }

  onPackagingLevelSelect(item: any) {
    // this.registerForm.patchValue({ packagingLevel: item.id });
  }

  onExportTypeSelect(item: any) {
    // this.registerForm.patchValue({ exportType: item.id });
  }

  changePackagingLevel(event: any) {
    // Handle packaging level change
  }

  changeExportType(event: any) {
    // Handle export type change
  }
}


