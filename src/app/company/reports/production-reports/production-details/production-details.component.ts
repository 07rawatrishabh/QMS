import { Component, OnInit } from "@angular/core";
import { ApiService } from "src/app/service/api-service/api-service.service";
import { Globals } from "./../../../../globals";
import { ActivatedRoute } from "@angular/router";
import { ENDPOINTS } from "src/app/common/endpoints";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ToastrService } from "ngx-toastr";
import * as XLSX from 'xlsx'
import * as moment from 'moment';

declare var jQuery: any;
@Component({
  selector: 'app-production-details',
  templateUrl: './production-details.component.html',
  styleUrls: ['./production-details.component.css']
})
export class ProductionDetailsComponent implements OnInit {
  manufacturerList = [];
  filteredList = [];
  stockList = [];
  loader = false;
  searchText = "";
  sortedCollection: any[];
  p;
  currentLimit;
  display: string = "none";
  pageLimits;
  location_id: any;
  roleId;
  location_name: any;
  identity = null;
  backButtonVisible = false;
  current_location: any;

  dropdownSettings = {
    idField: 'item_id',
    textField: 'item_text',
    singleSelection: true,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
    enableCheckAll: false,
    searchPlaceholderText: 'Search',
    noFilteredDataAvailablePlaceholderText: 'No data available',
    noDataAvailablePlaceholderText: 'No data available'
  };

  dropdownSettingsLocation = {
    idField: 'id',
    textField: 'name',
    singleSelection: true,
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  dropdownSettings1 = {
    idField: 'item_id',
    textField: 'item_text',
    singleSelection: false,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
    itemsShowLimit: 3
  };

  dropdownListSKU;
  dropdownListBatch;
  dropdownListLocation;
  currentSKU;
  currentBatch;
  listBatches: any = [];
  skus: any = [];

  submitted: Boolean = false;

  registerForm: FormGroup;
  show_daterange: boolean = true;



  constructor(
    private globals: Globals,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
  ) {
    // this.route.queryParams.subscribe((params) => {
    //   this.location_id = params["id"];
    //   this.location_name = params["name"];
    //   if (this.location_id) {
    //     this.backButtonVisible = true;
    //   }
    // });
    // this.roleId = localStorage.getItem('role_id');
  }

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    // this.getStockReport();

    this.registerForm = this.formBuilder.group({
      productId: ["", Validators.required],
      batchId: ["", Validators.required],
      locationId: ["", Validators.required],
      startDate: ["", Validators.required],
      endDate: ["", Validators.required]
    });
    this.getManufacturerDetails();
    // this.getSkuData();
    this.loadDatePickerScript1();
  }


  get f() {
    return this.registerForm.controls;
  }

  onRegisterFormReset() {
    this.submitted = false;
    this.registerForm.reset();
    setTimeout(() => {
      this.loadDatePickerScript1();
      this.registerForm.patchValue({
        // locationCode: this.locationCode,
        // locationId: this.locationId

      })
    }, 1);
  }




  async getSkuData() {
    await this.apiService.get(`${ENDPOINTS.product.list}`, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          data[i].item_id = data[i].id;
          data[i].item_text = data[i].name + ` (${data[i].sku})`;
          this.skus.push(data[i]);
        }
        console.log("skus->", this.dropdownListSKU);
      }
      this.skus.sort((a, b) => a.item_text.localeCompare(b.item_text));
      this.dropdownListSKU = this.skus;
    });
  }

  // async getSkuData(e) {
  //   await this.apiService.get(`${ENDPOINTS.product.list}?locationId=${e}`, true).subscribe((res: any) => {
  //     console.log("-----Response::", res);
  //     if (res.status == 200 && res.body.success == 1) {
  //       let data = res.body.data

  //       let skuLocWise = data.map(item => {
  //         return {
  //           item_id: item.id,
  //           item_text: item.sku
  //         }
  //       })
  //       console.log("SKU LOC WISE >>>>>>>>>",skuLocWise);
  //       this.dropdownListSKU = skuLocWise;
  //       console.log("skus->", this.dropdownListSKU);
  //     }
  //   });
  // }

  getStockReport() {
    this.registerForm.patchValue({ startDate: document.getElementById("startDate")["value"] });
    this.registerForm.patchValue({ endDate: document.getElementById("endDate")["value"] });
    console.log("report form ", this.registerForm.value);


    this.submitted = true
    if (this.registerForm.invalid) {
      return;
    }
    this.submitted = false
    this.loader = true;

    let locationId = this.location_id;
    let productId = this.currentSKU.item_id;
    // let batchId = this.currentBatch.item_id;
    this.apiService.post(ENDPOINTS.report.downloadProductionReport, { productId: this.registerForm.value.productId, batchId: this.registerForm.value.batchId, locationId: this.registerForm.value.locationId, startDate: this.registerForm.value.startDate, endDate: this.registerForm.value.endDate }, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        let data = response.body.data;
        if (data.length > 0) {
          let fileName = 'Mapping_Report_' + response.body.fileName;

          const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
          ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
          const wb: XLSX.WorkBook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
          XLSX.writeFile(wb, fileName);
        }
      }
      else {
        this.toastr.error(response.body.message);
      }
    }, error => {
      this.toastr.error("Some Internal Error");
      console.error(error);

      this.loader = false;
    });
  }


  async getProductBatches() {
    await this.apiService.get(`${ENDPOINTS.batch.listByProductId}/${this.currentSKU.item_id}`, true).subscribe((res: any) => {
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

  changeLocation(e) {
    this.registerForm.patchValue({
      itemCode: '',
      batchId: ''
    });
    this.getSkuData();
  }

  itemChanged(id) {
    console.log("----id", id);
    this.listBatches = [];
    this.dropdownListBatch = [];
    this.stockList = []
    this.currentSKU = this.skus.find(obj => obj.item_id == id);
    console.log("this.currentsku", this.currentSKU);

    this.getProductBatches()
    this.registerForm.patchValue({
      batchId: ''
    })
  }

  batchSelected(id) {
    this.stockList = []
    console.log("----id", id);
    this.currentBatch = this.listBatches.find(obj => obj.item_id == id);
    console.log("this.batch", this.currentBatch);
  }

  export(level, storageBin) {
    this.loader = true;
    let obj = {
      productId: this.registerForm.value.productId[0].item_id,
      batchId: this.registerForm.value.batchId[0].item_id,
      packagingLevel: level,
      storageBinId: storageBin
    }
    console.log("Obj", obj);

    this.apiService.post(`${ENDPOINTS.report.export}`, obj, true).subscribe(
      (response: any) => {
        this.loader = false;
        console.log("QR codes Data", response)
        if (response.status == 200 && response.body.success == 1) {
          let qrCodes = [];
          let data = response.body.data;
          let qty = 0;
          if (data.length > 0) {
            let fileName = 'Stock_Report_' + this.location_name + response.body.fileName;

            const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
            ws['!cols'] = [{ width: 80 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
            const wb: XLSX.WorkBook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
            XLSX.writeFile(wb, fileName);
          }
        }
        else {
          this.toastr.error(response.body.message);
        }
      },
      (error) => {
        this.loader = false;
        console.log(error);
        this.toastr.error("Some Internal Error");
      }
    );
  }

  getManufacturerDetails() {
    this.loader = true;
    this.apiService.get(ENDPOINTS.location.getLocations, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        this.manufacturerList = response.body.data;
        this.filteredList = this.manufacturerList;

        const extractedData = this.manufacturerList.map(item => {
          return {
            id: item.id,
            name: item.name
          }
        });

        this.dropdownListLocation = extractedData;
        console.log("Locations", extractedData);
      }
    }, error => {
      console.error(error);
      this.loader = false;
    });
  }

  loadDatePickerScript1() {
    jQuery(document).ready(function () {
      jQuery("#startDate").daterangepicker(
        {
          singleDatePicker: true,
          showDropdowns: true,
          locale: {
            format: "DD/MM/YYYY",
          },
          startDate: new Date(new Date().setFullYear(new Date().getFullYear()) - 1),
          endDate: new Date(new Date().setFullYear(new Date().getFullYear()) - 1),
          autoclose: true,
          minYear: 1901,
          maxDate: new Date(),
          // minDate: moment(new Date()).subtract(7, 'days').format("DD/MM/YYYY")
        }
      );

      jQuery("#endDate").daterangepicker(
        {
          singleDatePicker: true,
          showDropdowns: true,
          locale: {
            format: "DD/MM/YYYY",
          },
          startDate: new Date(new Date().setFullYear(new Date().getFullYear()) - 1),
          endDate: new Date(new Date().setFullYear(new Date().getFullYear()) - 1),
          autoclose: true,
          minYear: 1901,
          maxDate: new Date(),
          // minDate: ,
        },
        function (start, end, label) {
          // 

        }
      );

    });
  }

}
