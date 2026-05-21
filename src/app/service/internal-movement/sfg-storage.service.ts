import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpRequest } from "@angular/common/http";
import { LocalService } from '../storage/local.service'
const TOKEN = "TOKEN";
@Injectable({
  providedIn: 'root'
})
export class SfgStorageService {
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
  createSfgStorage(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}sfg-storage`, data, this.tokenHeader);
  }

  // GET request to fetch PO list
  getPoList(): Observable<any> {
    return this.http.get(`${this.baseUrl}ro/list/SFG`, this.tokenHeader);
  }
  update(id:string ,payload:any):Observable<any> {
    return this.http.post(`${this.baseUrl}sfg-storage/${id}`, payload, this.tokenHeader);
  }
  getById(id:string):Observable<any> {
    return this.http.get(`${this.baseUrl}sfg-storage/${id}`, this.tokenHeader);
  }
}
