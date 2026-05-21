import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})

export class GEOService {
  
  constructor(private http: HttpClient) { }

  /**
   * Convert lat,long string to city name
   * @param latLong - Format: "23.0751378,72.5256992"
   * @returns Observable<string> - City name or fallback
   */
  getCityFromCoordinates(latLong: string): Observable<string> {
    if (!latLong || !latLong.includes(',')) {
      return of('Invalid Location');
    }

    const [lat, lng] = latLong.split(',').map(coord => coord.trim());
    
    // Validate coordinates
    if (!lat || !lng || isNaN(Number(lat)) || isNaN(Number(lng))) {
      return of('Invalid Coordinates');
    }

    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        if (response && response.address) {
          // Priority: city > town > village > county > state
          return response.address.city || 
                 response.address.town || 
                 response.address.village || 
                 response.address.county ||
                 response.address.state || 
                 'Unknown Location';
        }
        return 'Unknown Location';
      }),
      catchError(error => {
        console.error('Geocoding error:', error);
        return of(latLong); // Fallback to showing coordinates
      })
    );
  }

  /**
   * Get full formatted address from coordinates
   * @param latLong - Format: "23.0751378,72.5256992"
   * @returns Observable<string> - Full address
   */
  getFullAddress(latLong: string): Observable<string> {
    if (!latLong || !latLong.includes(',')) {
      return of('Invalid Location');
    }

    const [lat, lng] = latLong.split(',').map(coord => coord.trim());
    
    if (!lat || !lng || isNaN(Number(lat)) || isNaN(Number(lng))) {
      return of('Invalid Coordinates');
    }

    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    
    return this.http.get<any>(url).pipe(
      map(response => response?.display_name || 'Unknown Location'),
      catchError(error => {
        console.error('Geocoding error:', error);
        return of(latLong);
      })
    );
  }

  /**
   * Get city and state from coordinates
   * @param latLong - Format: "23.0751378,72.5256992"
   * @returns Observable<string> - "City, State" format
   */
  getCityAndState(latLong: string): Observable<string> {
    if (!latLong || !latLong.includes(',')) {
      return of('Invalid Location');
    }

    const [lat, lng] = latLong.split(',').map(coord => coord.trim());
    
    if (!lat || !lng || isNaN(Number(lat)) || isNaN(Number(lng))) {
      return of('Invalid Coordinates');
    }

    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        if (response && response.address) {
          const city = response.address.city || 
                      response.address.town || 
                      response.address.village || 
                      'Unknown City';
          const state = response.address.state || '';
          
          return state ? `${city}, ${state}` : city;
        }
        return 'Unknown Location';
      }),
      catchError(error => {
        console.error('Geocoding error:', error);
        return of(latLong);
      })
    );
  }
}
