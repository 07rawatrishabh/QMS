import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from "ngx-toastr";
import { Globals } from 'src/app/globals';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { CompanyService } from '../../service/company.service';
import * as XLSX from 'xlsx';
import { ENDPOINTS } from 'src/app/common/endpoints';
import * as $ from "jquery";

@Component({
  selector: 'app-supply-chain-report',
  templateUrl: './supply-chain-report.component.html',
  styleUrls: ['./supply-chain-report.component.css']
})

export class SupplyChainReportComponent implements OnInit {
  reportForm: FormGroup;
  submitted = false;
  loader = false;
  searchText = "";
  sortedCollection: any[];
  order: string = "result.id";
  reverse: boolean = false;
  result: any = [];
  p;
  currentLimit;
  pageLimits;
  public skus: any = [];
  locationId: any;
  dropdownSettings: any;
  dropdownSettingsMultiSelect: any;
  transactionTypeSettings: any;
  dropdownList: any;
  currentItem: any;
  dropdownListLocations: any;
  dropdownListFromLocations: any;
  dropdownListToLocations: any;
  locations: any = [];
  cutomer: any = [];
  currentLocation: any;
  locationCode: any;
  roleId: any;
  localData: any;
  isDisplayed: boolean = false;
  isDisplayed1: boolean = false;
  isDisplayed2: boolean = false;
  isDisplayed3: boolean = false;
  isDisplayed4: boolean = false;
  transactionTypes: any = [
    // { id: 1, name: 'Code Generation' },
    { id: 1, name: 'Stock Outward' },
    { id: 2, name: 'Stock Inward' },
    { id: 5, name: 'Sales Order' },
    { id: 3, name: 'Sales Return' },
    { id: 4, name: 'Inventory Report' },

  ]
  constructor(private globals: Globals,
    public companyService: CompanyService,
    private router: Router,
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private localStorageService: LocalService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.roleId = this.localData ? Number(this.localData["role_id"]) : undefined;

    this.locationCode = this.localData ? this.localData["location_code"] : undefined;
    this.locationId = this.localData ? this.localData["location_id"] : "";

    if (!this.locationId) {
      this.locationId = ''
    }
  }

  ngOnInit(): void {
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

    this.dropdownSettingsMultiSelect = {
      idField: 'item_id',
      textField: 'item_text',
      allowSearchFilter: true,
      closeDropDownOnSelection: true,
      itemsShowLimit: 3
    };
    this.transactionTypeSettings = {
      idField: 'id',
      textField: 'name',
      singleSelection: true,
      allowSearchFilter: true,
      closeDropDownOnSelection: true,
      itemsShowLimit: 3
    };

    this.reportForm = this.formBuilder.group({
      transactionType: ["",],
      fromDate: ["", [/*Validators.required*/]],
      toDate: ["", [/*Validators.required*/]],
      locationId: [''],
      fromLocationId: [''],
      toLocationId: [''],
      productId: [""],
    });
    this.getLocations();
    this.getSkuData();
    this.getCustomer();
  }

  get f() {
    return this.reportForm.controls;
  }

  selectedTransactionType: any;

  onTransactionTypeSelect(item: any) {
    if (item && item.id) {
      this.reportForm.patchValue({
        transactionType: item.id
      });
      this.changeTransaction(item);
    }
  }

  async getCustomer() {
    await this.apiService.get(ENDPOINTS.customer.getCustomer, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          data[i].item_id = data[i].id;
          data[i].item_text = data[i].unique_name;
          this.cutomer.push(data[i]);
        }
        console.log("locations->", this.cutomer);
      }
      this.cutomer.sort((a, b) => a.item_text.localeCompare(b.item_text));


      // });
    });
  }

  async getLocations() {
    // await this.apiService.get(`company/location/get_locations`, true).subscribe((res: any) => {
    //   console.log("-----Response::", res);
    //   if (res.status == 200 && res.body.success == 1) {
    //     let data = res.body.data
    //     for (let i = 0; i < data.length; i++) {
    //       data[i].item_id = data[i].id;
    //       data[i].item_text = data[i].unique_name;
    //       this.locations.push(data[i]);
    //     }
    //     console.log("locations->", this.locations);
    //   }
    //   //this.locations.sort((a:any, b:any) => a.item_text.localeCompare(b.item_text));

    //   this.dropdownListLocations = this.locations;
    //   this.dropdownListFromLocations = this.locations;
    //   this.dropdownListToLocations = this.locations;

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
      // this.dropdownListFromLocations = this.locations;
      // this.dropdownListToLocations = this.locations;

      // });
    });
  }

  async getSkuData() {
    await this.apiService.get(`company/product`, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          let sku = data[i].sku;
          data[i].item_id = data[i].id;
          data[i].item_text = sku;
          this.skus.push(data[i]);
        }
        console.log("skus->", this.skus);
      }
      this.skus.sort((a: any, b: any) => a.item_text.localeCompare(b.item_text));
      this.dropdownList = this.skus;
    });
  }

  async setValidations() {
    if (this.reportForm.value.transactionType == undefined || this.reportForm.value.transactionType == 'undefined') {
      this.reportForm.get('transactionType').setValidators([Validators.required]);
      this.reportForm.get('transactionType').updateValueAndValidity();
    }
    else if (((this.reportForm.value.transactionType == '2' || this.reportForm.value.transactionType == 2) || (this.reportForm.value.transactionType == '3' || this.reportForm.value.transactionType == 3)) && this.reportForm.value.transactionType != undefined) {
      this.reportForm.get('fromLocationId').setValidators([Validators.required]);
      this.reportForm.get('toLocationId').setValidators([Validators.required]);
      this.reportForm.get('fromDate').setValidators([Validators.required]);
      this.reportForm.get('toDate').setValidators([Validators.required]);
      this.reportForm.get('fromLocationId').updateValueAndValidity();
      this.reportForm.get('toLocationId').updateValueAndValidity();
      this.reportForm.get('fromDate').updateValueAndValidity();
      this.reportForm.get('toDate').updateValueAndValidity();
    }
    else if ((this.reportForm.value.transactionType == '5' || this.reportForm.value.transactionType == 5)
      && this.reportForm.value.transactionType != undefined) {
      this.reportForm.get('fromLocationId').setValidators([Validators.required]);
      this.reportForm.get('toLocationId').setValidators([Validators.required]);
      this.reportForm.get('fromDate').setValidators([Validators.required]);
      this.reportForm.get('toDate').setValidators([Validators.required]);
      this.reportForm.get('fromLocationId').updateValueAndValidity();
      this.reportForm.get('toLocationId').updateValueAndValidity();
      this.reportForm.get('fromDate').updateValueAndValidity();
      this.reportForm.get('toDate').updateValueAndValidity();
    }
    else if ((this.reportForm.value.transactionType == '1' || this.reportForm.value.transactionType == 1)
      && this.reportForm.value.transactionType != undefined) {
      this.reportForm.get('fromLocationId').setValidators([Validators.required]);
      this.reportForm.get('toLocationId').setValidators([Validators.required]);
      this.reportForm.get('fromDate').setValidators([Validators.required]);
      this.reportForm.get('toDate').setValidators([Validators.required]);
      this.reportForm.get('fromLocationId').updateValueAndValidity();
      this.reportForm.get('toLocationId').updateValueAndValidity();
      this.reportForm.get('fromDate').updateValueAndValidity();
      this.reportForm.get('toDate').updateValueAndValidity();
    }
    else if ((this.reportForm.value.transactionType == '4' || this.reportForm.value.transactionType == 4) && this.reportForm.value.transactionType != undefined) {
      this.reportForm.get('locationId').setValidators([Validators.required]);
      this.reportForm.get('locationId').updateValueAndValidity();
    }
  }

  changeTransaction(e: any) {
    console.log(this.reportForm.value.transactionType);
    this.reportForm.patchValue({
      locationId: '',
      fromLocationId: '',
      toLocationId: '',
      productId: ''
    });
    this.reportForm.get('locationId').setValidators([]);
    this.reportForm.get('fromLocationId').setValidators([]);
    this.reportForm.get('toLocationId').setValidators([]);
    this.reportForm.get('productId').setValidators([]);
    this.reportForm.get('locationId').updateValueAndValidity();
    this.reportForm.get('fromLocationId').updateValueAndValidity();
    this.reportForm.get('toLocationId').updateValueAndValidity();
    this.reportForm.get('productId').updateValueAndValidity();

    if (this.reportForm.value.transactionType == '') {
      this.isDisplayed = false;
      this.isDisplayed1 = false;
      this.isDisplayed2 = false;
      this.isDisplayed3 = false;
      this.isDisplayed4 = false;
    } else if (this.reportForm.value.transactionType == 1) {
      this.isDisplayed1 = true;
      this.isDisplayed = false;
      this.isDisplayed2 = false;
      this.isDisplayed3 = false;
      this.isDisplayed4 = false;
      this.dropdownListToLocations = this.locations;
      this.dropdownListFromLocations = this.locations;
    } else if (this.reportForm.value.transactionType == 2) {
      this.isDisplayed2 = true;
      this.isDisplayed = false;
      this.isDisplayed1 = false;
      this.isDisplayed3 = false;
      this.isDisplayed4 = false;
      this.dropdownListToLocations = this.locations;
      this.dropdownListFromLocations = this.locations;

    } else if (this.reportForm.value.transactionType == 3) {
      this.isDisplayed2 = true;
      this.isDisplayed = false;
      this.isDisplayed1 = false;
      this.isDisplayed3 = false;
      this.isDisplayed4 = false;
      this.dropdownListFromLocations = []
      this.dropdownListToLocations = []
      this.dropdownListFromLocations = this.cutomer;
      this.dropdownListToLocations = this.locations;

    } else if (this.reportForm.value.transactionType == 4) {
      this.isDisplayed3 = true;
      this.isDisplayed = false;
      this.isDisplayed1 = false;
      this.isDisplayed2 = false;
      this.isDisplayed4 = false;
    } else if (this.reportForm.value.transactionType == 5) {
      this.isDisplayed1 = true;
      this.isDisplayed = false;
      this.isDisplayed2 = false;
      this.isDisplayed3 = false;
      this.isDisplayed4 = false;
      this.dropdownListToLocations = this.cutomer;
      this.dropdownListFromLocations = this.locations;


    }
  }

  itemChanged(id: any) {
    this.currentItem = this.skus.find((obj: any) => obj.item_id == id);
    console.log("current Item", id, this.currentItem);
  }

  onReportFormReset() {
    this.submitted = false;
    this.reportForm.reset();
    setTimeout(() => {
      this.reportForm.patchValue({
        locationCode: this.locationCode,
        locationId: this.locationId
      })
    }, 1);
    this.isDisplayed = false;
    this.isDisplayed1 = false;
    this.isDisplayed2 = false;
    this.isDisplayed3 = false;
    this.isDisplayed4 = false;
  }

  exportReport() {
    this.submitted = true;
    this.setValidations();


    if (this.reportForm.invalid) {
      console.log(">>>>>>>>>>returning");

      return;
    }
    let obj = {
      transactionType: this.reportForm.value.transactionType,
      fromDate: this.reportForm.value.fromDate,
      toDate: this.reportForm.value.toDate,
      locationId: this.reportForm.value.locationId,
      productId: this.reportForm.value.productId,
      fromLocationId: this.reportForm.value.fromLocationId,
      toLocationId: this.reportForm.value.toLocationId,
    }
    console.log("sending obj", obj);
    this.loader = true;
    this.apiService.post(ENDPOINTS.report.supplyChainReports, obj, true).subscribe(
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

}
