/**
 * @fileoverview HTTP Client Service
 * Generic HTTP wrapper service for all API calls
 * Handles authentication, error handling, headers, and logging
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export interface ApiResponse<T> {
  data?: T;
  total?: number;
  items?: T[];
  page?: number;
  totalPages?: number;
  message?: string;
  error?: string;
}

export interface ApiOptions {
  params?: HttpParams | { [param: string]: string | string[] };
  headers?: { [header: string]: string | string[] };
  reportProgress?: boolean;
  withCredentials?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class HttpClientService {
  private apiUrl = `${environment.apiURL.replace(/\/$/, '')}/api/v1`;
  private tokenKey = 'access_token';
  private legacyTokenKey = 'qms_token';

  constructor(private http: HttpClient) {}

  /**
   * Get full API URL
   */
  getApiUrl(): string {
    return this.apiUrl;
  }

  /**
   * Get authorization header with token
   */
  private getAuthHeaders(): { [header: string]: string } {
    const token = this.getToken();
    return {
      'Authorization': token ? `Bearer ${token}` : '',
      'x-access-token': token || '',
      'Content-Type': 'application/json'
    };
  }

  /**
   * Get stored authentication token
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey) || localStorage.getItem(this.legacyTokenKey);
  }

  /**
   * Set authentication token
   */
  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Clear authentication token
   */
  clearToken(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.legacyTokenKey);
  }

  /**
   * Build full URL
   */
  private buildUrl(endpoint: string): string {
    if (endpoint.startsWith('http')) {
      return endpoint;
    }
    return `${this.apiUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  }

  /**
   * GET request
   */
  get<T = any>(
    endpoint: string,
    options?: ApiOptions
  ): Observable<ApiResponse<T> | T> {
    const url = this.buildUrl(endpoint);
    const headers = { ...this.getAuthHeaders(), ...options?.headers };

    return this.http.get<any>(url, {
      headers,
      params: options?.params,
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      tap(response => {
        this.logRequest('GET', endpoint, null, response);
      }),
      catchError(error => this.handleError(error, 'GET', endpoint))
    );
  }

  /**
   * POST request
   */
  post<T = any>(
    endpoint: string,
    body: any = {},
    options?: ApiOptions
  ): Observable<ApiResponse<T> | T> {
    const url = this.buildUrl(endpoint);
    const headers = { ...this.getAuthHeaders(), ...options?.headers };

    return this.http.post<any>(url, body, {
      headers,
      params: options?.params,
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      tap(response => {
        this.logRequest('POST', endpoint, body, response);
      }),
      catchError(error => this.handleError(error, 'POST', endpoint))
    );
  }

  /**
   * PUT request
   */
  put<T = any>(
    endpoint: string,
    body: any = {},
    options?: ApiOptions
  ): Observable<ApiResponse<T> | T> {
    const url = this.buildUrl(endpoint);
    const headers = { ...this.getAuthHeaders(), ...options?.headers };

    return this.http.put<any>(url, body, {
      headers,
      params: options?.params,
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      tap(response => {
        this.logRequest('PUT', endpoint, body, response);
      }),
      catchError(error => this.handleError(error, 'PUT', endpoint))
    );
  }

  /**
   * PATCH request
   */
  patch<T = any>(
    endpoint: string,
    body: any = {},
    options?: ApiOptions
  ): Observable<ApiResponse<T> | T> {
    const url = this.buildUrl(endpoint);
    const headers = { ...this.getAuthHeaders(), ...options?.headers };

    return this.http.patch<any>(url, body, {
      headers,
      params: options?.params,
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      tap(response => {
        this.logRequest('PATCH', endpoint, body, response);
      }),
      catchError(error => this.handleError(error, 'PATCH', endpoint))
    );
  }

  /**
   * DELETE request
   */
  delete<T = any>(
    endpoint: string,
    options?: ApiOptions
  ): Observable<ApiResponse<T> | T> {
    const url = this.buildUrl(endpoint);
    const headers = { ...this.getAuthHeaders(), ...options?.headers };

    return this.http.delete<any>(url, {
      headers,
      params: options?.params,
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      tap(response => {
        this.logRequest('DELETE', endpoint, null, response);
      }),
      catchError(error => this.handleError(error, 'DELETE', endpoint))
    );
  }

  /**
   * Upload file
   */
  uploadFile<T = any>(
    endpoint: string,
    file: File,
    additionalFormData?: { [key: string]: any }
  ): Observable<ApiResponse<T> | T> {
    const url = this.buildUrl(endpoint);
    const formData = new FormData();
    formData.append('file', file);

    // Add additional form data if provided
    if (additionalFormData) {
      Object.keys(additionalFormData).forEach(key => {
        formData.append(key, additionalFormData[key]);
      });
    }

    const token = this.getToken();
    const headers: any = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return this.http.post<any>(url, formData, {
      headers,
      reportProgress: true
    }).pipe(
      tap(response => {
        this.logRequest('POST (Upload)', endpoint, 'FormData with file', response);
      }),
      catchError(error => this.handleError(error, 'POST (Upload)', endpoint))
    );
  }

  /**
   * Download file
   */
  downloadFile(
    endpoint: string,
    filename: string = 'download'
  ): Observable<Blob> {
    const url = this.buildUrl(endpoint);
    const headers = this.getAuthHeaders();

    return this.http.get(url, {
      headers,
      responseType: 'blob'
    }).pipe(
      tap((response: Blob) => {
        this.logRequest('GET (Download)', endpoint, null, 'Blob');
        this.saveFile(response, filename);
      }),
      catchError(error => this.handleError(error, 'GET (Download)', endpoint))
    );
  }

  /**
   * Save file to local system
   */
  private saveFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse, method: string, endpoint: string): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = error.error?.message || error.error?.error || `Server error: ${error.status}`;
    }

    this.logError(method, endpoint, error);

    // Handle specific status codes
    if (error.status === 401) {
      // Unauthorized - clear token and redirect to login
      this.clearToken();
      // You might want to emit an event or navigate to login here
    }

    return throwError(() => ({
      status: error.status,
      message: errorMessage,
      error: error.error
    }));
  }

  /**
   * Log successful request
   */
  private logRequest(method: string, endpoint: string, body: any, response: any): void {
    if (!environment.production) {
      console.log(`[${method}] ${endpoint}`, {
        request: body,
        response: response
      });
    }
  }

  /**
   * Log errors
   */
  private logError(method: string, endpoint: string, error: HttpErrorResponse): void {
    console.error(`[${method}] ${endpoint}`, {
      status: error.status,
      error: error.error,
      message: error.message
    });
  }
}
