// import { Injectable } from '@angular/core';

  
// }
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
 import { HttpClient, HttpHeaders, HttpRequest } from "@angular/common/http";
import { LocalService } from '../storage/local.service'

@Injectable({
  providedIn: 'root'
})
export class ExcessMaterialService {
  private baseUrl = `${environment.apiURL}`; 

  localData:any;
  httpOptions:any;
  tokenHeader:any;
  constructor(private http: HttpClient, private localStorageService: LocalService) {
  
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble)

  this.tokenHeader = {
      observe: "response",
      headers: {
        "x-access-token": localStorage.getItem("access_token"),
      }
    };

  }

  // POST request to save SFG Storage
  excessMaterialEntry(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}excess-material`, data, this.tokenHeader);
  }

  // GET request to fetch PO list
  getPoList(): Observable<any> {
    return this.http.get(`${this.baseUrl}ro`, this.tokenHeader);
  }
   getLotDetails(lot_id): Observable<any> {
    return this.http.get(`${this.baseUrl}excess-material/getLotsDetails/:lot_id`, this.tokenHeader);
  }

  getRawMaterial():Observable<any> {
    return this.http.get(`${this.baseUrl}raw-materials/excess/list`, this.tokenHeader);
  }
}
