import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MaterialOutwardService {
  // private baseUrl = 'http://localhost:4001';
  private baseUrl = environment.apiURL;
  // private BASE_URL = environment.apiURL + 'sfg';
  
 constructor(private http: HttpClient) { }
    
  // ---------------- QRO ---------------- //
    
  // getAllQROs(): Observable<any> {
  //   return this.http.get(`${this.baseUrl}/qro`);
  // }

  getFilteredQROs() {
    return this.http.get<any>(`${this.baseUrl}qro/filtered`);
  }

  getFilteredROs() {
    return this.http.get(`${this.baseUrl}ro/filtered`);
  }

  addQRO(qroPayload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}qro`, qroPayload);
  }

  getQROLots(qroId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}qro/lots/${qroId}`);
  }

  markDispatchBags(payload: {
    qro_id: string;
    lot_id: string;
    pallete_code: string;
    bags: string[];
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}qro/scan`, payload);
  }

  // ------------ MATERIAL OUTWARD ------------ //

  getAllOutwardEntries(): Observable<any> {
    return this.http.get(`${this.baseUrl}material-outward`);
  }

  addMaterialOutward(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}material-outward`, payload);
  }

  updateOutward(id: string, payload: any) {
    return this.http.patch(`${this.baseUrl}material-outward/${id}`, payload);
  }


  getOutwardById(id: string) {
    return this.http.get(`${this.baseUrl}material-outward/${id}`);
  }

  getPalletsByQRO(qroNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}material-outward/${qroNumber}`);
  }

  getPalletStatus(qroNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}material-outward/pallet-status/${qroNumber}`);
  }

  disallocateByLocation(location: string, pallet_name: string) {
    const url = `${this.baseUrl}material-outward/disallocate-by-location/${location}/${pallet_name}`;
    return this.http.get(url);
  }


  // disallocateByQro(palletIds: string[]): Observable<any> {
  //   return this.http.post(`${this.baseUrl}/material-outward/disallocate`, {
  //     pallets: palletIds
  //   });
  // }
  disallocateByQro(qroNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}material-outward/disallocate/${qroNumber}`);
  }



  // get the process line 
   getProcessLines(): Observable<any> {
    return this.http.get(`${this.baseUrl}location/lines`);
  }
}