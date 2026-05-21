import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders, HttpRequest } from "@angular/common/http";
import { environment } from "../../environments/environment";

const TOKEN = "TOKEN";

const httpOptions = {
  headers: new HttpHeaders({
    "x-key": localStorage.getItem("x-key"),
    "x-access-token": localStorage.getItem("access_token")
  })
};

@Injectable({
  providedIn: "root"
})
export class AdminService {
  constructor(private httpClient: HttpClient) {}

  customer_list() {
    return this.httpClient.get(`${environment.apiURL}company/customer`, httpOptions);
  }
  consumer_list(){
    // return this.httpClient.get(`${environment.apiURL}company/consumer-list`,httpOptions);
    return this.httpClient.get(`${environment.apiURL}company/consumer-list`,httpOptions).subscribe((res:any)=>{
      console.log(res);
    })
  }
  channelpartner_list(){
    return this.httpClient.get(`${environment.apiURL}company/consumer-list?for=cp`, httpOptions);
    // return this.httpClient.get(`${environment.apiURL}company/customer`,httpOptions);
  }
  consumer_details(id){
    return this.httpClient.get(`${environment.apiURL}company/consumer-details?id=`+id,httpOptions);
  }
  customer_complain_list() {
    return this.httpClient.get(
      `${environment.apiURL}customerComplaints`,
      httpOptions
    );
  }
  customer_complain_edit(id) {
    return this.httpClient.get(
      `${environment.apiURL}customerComplaints/${id}`,
      httpOptions
    );
  }
  Company_totalSku() {
    return this.httpClient.get(
      `${environment.apiURL}dashboardTotalSku`,
      httpOptions
    );
  }
  Company_totalSkuQrcode() {
    return this.httpClient.get(
      `${environment.apiURL}dashboardTotalSkuQrcode`,
      httpOptions
    );
  }
  Company_totalShipperQrcode() {
    return this.httpClient.get(
      `${environment.apiURL}dashboardTotalShipperRrcodes`,
      httpOptions
    );
  }
  Company_totalProductBatches() {
    return this.httpClient.get(
      `${environment.apiURL}dashboardTotalProductBatches`,
      httpOptions
    );
  }
}
