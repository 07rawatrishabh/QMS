import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { CompanyService } from "../../../company/service/company.service";
import { ToastrService } from "ngx-toastr";
import { Globals } from "./../../../globals";

declare var $: any;

@Component({
  selector: "app-batchlist",
  templateUrl: "./batchlist.component.html",
  styleUrls: ["./batchlist.component.css"],
})
export class BatchlistComponent implements OnInit {

  searchText = "";
  order: string = "batch_no";
  reverse: boolean = false;

  result: any[] = [];

  p: number = 1;
  currentLimit: number = 10;
  pageLimits: any;

  deleteId: any;
  skuData: any;
  sku_id: any;
  skus: any[] = [];

  loader: boolean = false;

  csvOptions = {
    fieldSeparator: ",",
    quoteStrings: '"',
    decimalseparator: ".",
    showLabels: true,
    showTitle: false,
    title: "Qrcode List :",
    useBom: true,
    noDownload: false,
    headers: [],
  };

  constructor(
    private globals: Globals,
    private toastr: ToastrService,
    public companyService: CompanyService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.p = this.globals.p || 1;
    this.currentLimit = this.globals.currentLimit || 10;
    this.pageLimits = this.globals.pageLimits;

    this.BatchList();
    this.getSkuData();
  }

  BatchList() {
    this.loader = true;
    const id = "";

    this.companyService.getBatchList(id).subscribe((res: any) => {
      this.loader = false;
      this.result = res?.data || [];
    });
  }

  getSkUBatches(event: any) {
    this.loader = true;
    let skuId = "";

    if (event?.value && event.value !== "1") {
      skuId = this.sku_id = event.value;
    }

    this.companyService.getBatchList(skuId).subscribe((res: any) => {
      this.loader = false;
      this.result = res?.data || [];
    });
  }

  setOrder(value: string) {
    if (this.order === value) {
      this.reverse = !this.reverse;
    }
    this.order = value;
  }

  opendeleteModal(id: any) {
    this.deleteId = id;
    $("#exampleModal").modal("show");
  }

  batchDelete(batchId: any) {
    this.companyService.delete_batch(batchId).subscribe((res: any) => {
      if (res?.success === 1) {
        this.toastr.success(res.message);
        setTimeout(() => {
          this.router.navigate(["/batch"]);
        }, 3000);
      }
    });
  }


  // this changes for showing up the listing in the angular 18

  getSkuData() {
    this.companyService.product_full_list().subscribe((res: any) => {
      this.skuData = res?.data || [];
      const rObj: any[] = [];

      rObj.push({ id: "1", text: "ALL" });

      for (let i = 0; i < this.skuData.length; i++) {
        const displaySKU =
          this.skuData[i].sku + " (" + this.skuData[i].name + ")";
        rObj.push({ id: this.skuData[i].id, text: displaySKU });
      }

      this.skus = rObj;
    });
  }
}
