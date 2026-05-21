import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from "@angular/common/http";
import { timeout, catchError } from 'rxjs/operators';
import { LocalService } from '../storage/local.service';
import { Observable,of } from 'rxjs';
 
 
interface LotExistsResponse {
  success: number;
  data: {
    exists: boolean;
    lotId?: string;
  };
}
 
 

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  apiURL = environment.apiURL;
  tokenHeader: any;
  simpleHeader: object = { observe: "response" };;
  localData: any;

  constructor(private http: HttpClient, private localStorageService: LocalService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble)
  }

  checkLotExists(lotNumber: string): Observable<LotExistsResponse> {
    return this.http.get<LotExistsResponse>(`${this.apiURL}rm-lots/checkExists/${lotNumber}`).pipe(
      catchError(error => {
        console.error('Error checking lot existence:', error);
        return of({ success: 0, data: { exists: false } });
      })
    );
  }
 
 
  getHeaders() {
    this.tokenHeader = {
      observe: "response",
      headers: {
        "x-access-token": localStorage.getItem("access_token"),
      }
    };
  }

  get(path, token = null, isDownloadable = null) {
    this.getHeaders();

    if (isDownloadable) {
      this.tokenHeader.responseType = 'arraybuffer';
    }

    return this.http.get(
      this.apiURL + path,
      token ? this.tokenHeader : this.simpleHeader
    ); 
  }

  post(path, data, token = null) {
    this.getHeaders();

    return this.http.post(
      this.apiURL + path,
      data,
      token ? this.tokenHeader : this.simpleHeader
    );
  }

  put(path, data, token = null) {
    this.getHeaders();

    return this.http.put(
      this.apiURL + path,
      data,
      token ? this.tokenHeader : this.simpleHeader
    );
  }

  delete(path, token = null) {
    this.getHeaders();

    return this.http.delete(
      this.apiURL + path,
      token ? this.tokenHeader : this.simpleHeader
    );
  }
}
