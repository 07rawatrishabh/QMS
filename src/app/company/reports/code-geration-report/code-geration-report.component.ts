import { Component, OnInit } from "@angular/core";
import { ApiService } from "src/app/service/api-service/api-service.service";
import { Globals } from "./../../../globals";
import { ActivatedRoute } from "@angular/router";
import { ENDPOINTS } from "src/app/common/endpoints";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx'
import * as moment from 'moment';

declare var jQuery: any;
@Component({
  selector: 'app-code-geration-report',
  templateUrl: './code-geration-report.component.html',
  styleUrls: ['./code-geration-report.component.css']
})
export class CodeGerationReportComponent implements OnInit {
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

  start: any = null;
  end: any = null;
  dropdownSettings = {
    idField: 'item_id',
    textField: 'item_text',
    singleSelection: true,
    allowSearchFilter: true,
    closeDropDownOnSelection: true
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
    public toastr: ToastrService
  ) {
    this.start = moment(new Date()).subtract(7, 'days').format("YYYY-MM-DD")
    this.end = moment(new Date()).format("YYYY-MM-DD")
  }

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    // this.getStockReport();

    this.registerForm = this.formBuilder.group({
      startDate: [moment(new Date()).subtract(31, 'days').format("YYYY-MM-DD"), Validators.required],
      endDate: [moment(new Date()).format("YYYY-MM-DD"), Validators.required]
    });
  }


  get f() {
    return this.registerForm.controls;
  }

  onRegisterFormReset() {
    this.submitted = false;
    this.registerForm.reset();
    setTimeout(() => {
      // this.loadDatePickerScript1();
      this.registerForm.patchValue({
        // locationCode: this.locationCode,
        // locationId: this.locationId

      })
    }, 1);
  }

  getStockReport() {
    // this.registerForm.patchValue({ startDate: document.getElementById("startDate")["value"] });
    // this.registerForm.patchValue({ endDate: document.getElementById("endDate")["value"] });
    console.log("report form ", this.registerForm.value);


    this.submitted = true
    if (this.registerForm.invalid) {
      return;
    }
    this.submitted = false
    this.loader = true;
    this.apiService.post(ENDPOINTS.report.codeGenerationReports, { startDate: this.registerForm.value.startDate, endDate: this.registerForm.value.endDate }, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        let data = response.body.data;
        if (data.length > 0) {
          let fileName = 'Code_Generation_Report_' + response.body.fileName;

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
