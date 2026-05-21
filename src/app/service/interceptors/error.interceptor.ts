/**
 * @fileoverview Error Handling HTTP Interceptor
 * Handles HTTP errors globally and displays user-friendly messages
 */

import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export interface ErrorDetails {
  status: number;
  message: string;
  timestamp: string;
  path: string;
  details?: any;
}

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorDetails = this.formatError(error, request.url);

        // Log error in production if error tracking is enabled
        if (environment.features.enableErrorTracking) {
          this.logError(errorDetails);
        }

        // Log in console in development
        if (!environment.production) {
          console.error('HTTP Error:', errorDetails);
        }

        return throwError(() => errorDetails);
      })
    );
  }

  /**
   * Format HTTP error into standard error object
   */
  private formatError(error: HttpErrorResponse, url: string): ErrorDetails {
    let message = 'An unexpected error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      message = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 400:
          message = 'Bad Request: ' + (error.error?.message || 'Invalid input');
          break;
        case 401:
          message = 'Unauthorized: Please login again';
          break;
        case 403:
          message = 'Forbidden: You do not have permission to access this resource';
          break;
        case 404:
          message = 'Not Found: The requested resource was not found';
          break;
        case 409:
          message = 'Conflict: ' + (error.error?.message || 'The resource already exists');
          break;
        case 500:
          message = 'Server Error: Please try again later';
          break;
        case 503:
          message = 'Service Unavailable: Please try again later';
          break;
        default:
          message = error.error?.message || `HTTP Error ${error.status}`;
      }
    }

    return {
      status: error.status,
      message,
      timestamp: new Date().toISOString(),
      path: url,
      details: error.error
    };
  }

  /**
   * Log error to backend or monitoring service
   */
  private logError(errorDetails: ErrorDetails): void {
    // TODO: Implement error logging to backend or monitoring service (Sentry, etc.)
    console.error('Error logged:', errorDetails);
  }
}
