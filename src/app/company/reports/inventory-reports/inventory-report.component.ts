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
  selector: 'app-inventory-report',
  templateUrl: './inventory-report.component.html',
  styleUrls: ['./inventory-report.component.css']
})
export class InventoryReportComponent implements OnInit {
  defaultExportType = '2';
  loader = false;
  inventoryForm: FormGroup;
  dropdownSettings: any;
  dropdownList: any;
  dropdownListLocations: any;
  submitted = false;
  dropdownListBatch: any;
  listBatches: any = [];
  currentBatch: any;
  roleId: any;
  localData: any;
  locationCode: any;
  locationId: any;
  locations: any = [];
  currentLocation: any;
  public skus: any = [];
  isNewBatch = false;
  currentItem: any;
  constructor(
    private globals: Globals,
    public companyService: CompanyService,
    private router: Router,
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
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
    this.inventoryForm = this.formBuilder.group({
      locationId: ['', Validators.required],
      productId: ['',],
      batchId: ['',],
      packagingLevel: [''],
      exportType: ['', Validators.required],
      locationType: [1, Validators.required]
    });

    this.getLocations();
    this.getSkuData();
  }
  get f() {
    return this.inventoryForm.controls;
  }
  itemChanged(id: any) {
    this.isNewBatch = false;
    this.currentItem = this.skus.find(obj => obj.item_id == id);
    console.log("current Item", id, this.currentItem);

    this.getProductBatches()

    this.inventoryForm.patchValue({
      poId: '',
      batchId: ''
    })
  }

  onChangeLevelOrType() {

    if (this.inventoryForm.value.exportType == 1) {
      console.log("Setting Validators::");
      this.inventoryForm.controls["packagingLevel"].setValidators([Validators.required]);
    } else {
      console.log("Removing Validators::");
      this.inventoryForm.controls["packagingLevel"].clearValidators();
    }

    if (['P', 'S', 'T'].includes(this.inventoryForm.value.packagingLevel) && this.inventoryForm.value.exportType == 1) {
      this.inventoryForm.controls["productId"].setValidators([Validators.required]);
      this.inventoryForm.controls["batchId"].setValidators([Validators.required]);
    } else {
      this.inventoryForm.controls["productId"].clearValidators();
      this.inventoryForm.controls["batchId"].clearValidators();
    }

    this.inventoryForm.controls["productId"].updateValueAndValidity();
    this.inventoryForm.controls["batchId"].updateValueAndValidity();
    this.inventoryForm.controls["packagingLevel"].updateValueAndValidity();
  }
  batchSelected(id: any) {
    console.log("----id", id);
    this.currentBatch = this.listBatches.find(obj => obj.item_id == id);
    console.log("this.batch", this.currentBatch);
  }

  onRegisterFormReset() {
    this.submitted = false;
    this.inventoryForm.reset();
    setTimeout(() => {
      this.inventoryForm.patchValue({
        locationCode: this.locationCode,
        locationId: this.locationId,
        exportType: "2"
      })
    }, 1);
  }

  async getLocations(isCustomer = false) {
    this.locations = []
    await this.apiService.get(`${ENDPOINTS.location.getAllLocations}?isCustomer=${isCustomer}`, true).subscribe((res: any) => {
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


  onLoactionType() {
    this.inventoryForm.patchValue({
      locationId: ''
    })

    if (this.inventoryForm.value.locationType == 2) { // Customer
      this.getLocations(true)
    } else {
      this.getLocations()
    }
  }


  async getSkuData() {
    await this.apiService.get(ENDPOINTS.product.list, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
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

  exportReport() {
    this.submitted = true;
    if (this.inventoryForm.invalid) {
      return;
    }

    this.loader = true;

    console.log("this.inventoryForm ", this.inventoryForm.value.locationId[0].item_id);

    let obj = {
      locationId: this.inventoryForm.value.locationId[0]?.item_id,
      productId: this.inventoryForm.value.productId[0]?.item_id,
      batchId: this.inventoryForm.value.batchId[0]?.item_id,
      packagingLevel: this.inventoryForm.value.packagingLevel,
      exportType: this.inventoryForm.value.exportType
    }

    this.apiService.post(ENDPOINTS.report.inventoryReport, obj, true).subscribe(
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
