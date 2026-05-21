import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HttpClient, HttpHeaders, HttpRequest } from "@angular/common/http";
import { LocalService } from './storage/local.service';
const TOKEN = "TOKEN";
// const BASE_URL = 'http://localhost:4001/sfg';



@Injectable({
  providedIn: 'root'
})
export class SfgRecipeService {
  private BASE_URL = environment.apiURL + 'sfg';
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

  
  list(): Observable<any> {
    return this.http.get(this.BASE_URL,this.tokenHeader);
  }
  
  one(id: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/${id}`,this.tokenHeader);
  }

  add(data: any): Observable<any> {
    return this.http.post(this.BASE_URL, data,this.tokenHeader);
  }

  update(id: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/${id}`, data,this.tokenHeader);
  }

  // delete(id: string): Observable<any> {
  //   return this.http.delete(`${BASE_URL}/${id}`);
  // }
}
