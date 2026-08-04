import { Component, OnInit } from "@angular/core";
import { ApiService } from "src/app/service/api-service/api-service.service";
import { Globals } from "./../../../../globals";
import { ActivatedRoute } from "@angular/router";
import { ENDPOINTS } from "src/app/common/endpoints";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ToastrService } from "ngx-toastr";
import * as XLSX from 'xlsx'

@Component({
  selector: "app-stock",
  templateUrl: "./stock.component.html",
  styleUrls: ["./stock.component.css"],
})
export class StockComponent implements OnInit {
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
    closeDropDownOnSelection: true
  };;
  dropdownListSKU;
  dropdownListBatch;
  currentSKU;
  currentBatch;
  listBatches: any = [];
  skus: any = [];
  Reportdata: any;
  submitted: Boolean = false;

  registerForm: FormGroup;
  itemCode: any = "-";
  disableButton: boolean = true;
  level = {
    "P": "Primary",
    "S": "Secondary",
    "T": "Tertiary",
    "O": "Outer"
  };

  constructor(
    private globals: Globals,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
  ) {
    this.route.queryParams.subscribe((params) => {
      this.location_id = params["id"];
      this.location_name = params["name"];
      if (this.location_id) {
        this.backButtonVisible = true;
      }
    });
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
    });
    this.getSkuData()
  }


  get f() {
    return this.registerForm.controls;
  }



  async getSkuData() {
    await this.apiService.get(ENDPOINTS.product.list, true).subscribe((res: any) => {
      console.log("-----Response::", res);
      if (res.status == 200 && res.body.success == 1) {
        let data = res.body.data
        for (let i = 0; i < data.length; i++) {
          let sku = data[i].sku;
          data[i].item_id = data[i].id;
          data[i].item_text = `${data[i].name} (${sku})`;
          this.skus.push(data[i]);
        }
        console.log("skus->", this.dropdownListSKU);
      }
      this.skus.sort((a, b) => a.item_text.localeCompare(b.item_text));
      this.dropdownListSKU = this.skus;
    });
  }

  getStockReport() {
    this.submitted = true
    if (this.registerForm.invalid) {
      return;
    }
    this.submitted = false
    this.loader = true;
    let locationId = this.location_id;
    let productId = this.currentSKU.item_id;
    let batchId = this.currentBatch.item_id;
    this.apiService.get(ENDPOINTS.report.byProductId + `?locationId=${locationId}&&productId=${productId}&&batchId=${batchId}`, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        this.stockList = response.body.data;

        if (this.stockList.length > 0) {
          this.disableButton = false;
          console.log("Report");
          console.log("", this.stockList);

          this.Reportdata = this.stockList.map(x => {
            return {
              "Location Name": this.location_name,
              "Product Name": this.currentSKU.item_text,
              // "Batch No": x.product_batch.batch_no,
              "Batch No": this.currentBatch.item_text,
              "Packaging Level": this.level[x.packaging_level],
              "Units": x.qty,
              // "Date & Time": moment(x.createdAt).format("YYYY-MM-DD HH:mm")
            }
          });

          // const currentDate = new Date();
          // let date = this.formatDateToString(currentDate);
          // let fileName = 'Stock_Report_' + date  + '.xlsx';;

          // const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
          // ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
          // const wb: XLSX.WorkBook = XLSX.utils.book_new();
          // XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
          // XLSX.writeFile(wb, fileName);

          console.log("d", this.Reportdata);
        }
        else {
          this.toastr.error("No Details To Export");
        }
        // this.current_location = response.body.location;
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

  getReport() {
    if (this.Reportdata) {

      const currentDate = new Date();
      let date = this.formatDateToString(currentDate);
      let fileName = 'Stock_Report_' + date + '.xlsx';;

      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.Reportdata);
      ws['!cols'] = [{ width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 10 }, { width: 10 }, { width: 15 }, { width: 10 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }]
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      XLSX.writeFile(wb, fileName);
    }
    else {
      console.log("no data")
      this.toastr.error("No Details To Export");
    }
  }

  formatDateToString(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = String(date.getFullYear());
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day}_${month}_${year}_${hours}_${minutes}`;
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


  itemChanged(id, name) {
    this.itemCode = name;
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

}
