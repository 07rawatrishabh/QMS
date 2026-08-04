import { Component, OnInit } from "@angular/core";
import { ApiService } from "src/app/service/api-service/api-service.service";
import { ActivatedRoute } from "@angular/router";
import { Globals } from "./../../../../globals";
import * as moment from "moment";
// import { AngularCsv } from "angular7-csv/dist/Angular-csv";
import {ngxCsv} from 'ngx-csv/ngx-csv';

@Component({
  selector: "app-stock-details",
  templateUrl: "./stock-details.component.html",
  styleUrls: ["./stock-details.component.css"],
})
export class StockDetailsComponent implements OnInit {
  stockList = [];
  skuId;
  binId;
  csvOptions = {
    fieldSeparator: ",",
    quoteStrings: '"',
    decimalseparator: ".",
    showLabels: true,
    showTitle: false,
    title: "Qrcode List :",
    useBom: true,
    noDownload: false,
    headers: ["Data", "Subcode"/*, "Batch No.", "Mfg. Date", "Exp. Date"*/], //headers: ["QrCode"]
  };
  // totalUnits = 0;
  loader = true;
  searchText = "";
  sortedCollection: any[];
  p;
  reverse: boolean = false;
  order: string = "";
  currentLimit;
  display: string = "none";
  pageLimits;
  id;
  identity;
  sku;
  bin;
  units;
  location_id;
  location_name;
  constructor(
    private apiService: ApiService,
    private globals: Globals,
    private route: ActivatedRoute
  ) {
    this.route.queryParams
    .subscribe((params) => {
      this.sku = params.sku;
      this.bin = params.b;
      this.units = params.u;
      this.binId = params.bin ? params.bin : null;
      this.location_id = params.location_id;
      this.location_name = params.ln;
    });
  }

  ngOnInit() {
    this.p = this.globals.p;
    this.currentLimit = this.globals.currentLimit;
    this.pageLimits = this.globals.pageLimits;

    this.getStockReport();
  }

  getStockReport() {
    this.loader = true;
    let query = "?sku="+this.sku+"&storagebin_id="+this.binId;
    this.apiService.get("company/stockReport/detailedStockList"+query, true).subscribe((response: any) => {
      this.loader = false;
      if (response.status == 200 && response.body.success == 1) {
        this.stockList = response.body.data;
      }
    }, error => {
      console.error(error);
      this.loader = false;
    });
  }

  setOrder(value: string) {
    console.log(value);
    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }

  getQRCodes(batch_id) {
    this.loader = true;
    this.apiService.get(`company/stock-report/csv?id=${this.location_id}&product_id=${this.sku}&batch_id=${batch_id}`, true).subscribe(
      (response: any) => {
        if (response.status == 200 && response.body.success == 1) {
          let qrCode = [];
          qrCode = response.body.qrCodes.map((item) => {
            console.log(item)
            return {
              //Data: `UID ${item.qr_code} B.NO ${item.product_batch.batch_no} MFG DT ${moment(item.product_batch.manufacturing_date).format("DD-MMM-YY").toUpperCase()} EXP DT ${moment(item.product_batch.expiry_date).format("DD-MMM-YY").toUpperCase()} www.ttags.in/${item.qr_code}`,
              Data: `UID ${item.qr_code} B.NO ${item.product_batch.batch_no} MFG DT ${moment(new Date(item.product_batch.manufacturing_date)).format("DD-MMM-YY").toUpperCase()} EXP DT ${moment(new Date(item.product_batch.expiry_date)).format("DD-MMM-YY").toUpperCase()} www.ttags.in/${item.qr_code}`,
              Subcode: item.qr_code,
              //SKU: item.product.sku,
              //"Batch No.": item.product_batch.batch_no,
              /*"Mfg. Date": moment(
                new Date(item.product_batch.manufacturing_date)
              ).format("DD-MM-YYYY"),
              "Exp. Date": moment(
                new Date(item.product_batch.expiry_date)
              ).format("DD-MM-YYYY"),*/
            };
          });

          let fileName =
            response.body.qrCodes[0].product_batch.batch_no; + "_stock-report";
          new ngxCsv(qrCode, fileName, this.csvOptions);
          this.loader = false;
        }
      },
      (error) => {
        this.loader = false;
        console.log(error);
      }
    );
  }


}


