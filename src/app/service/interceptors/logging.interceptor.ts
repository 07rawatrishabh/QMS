/**
 * @fileoverview Logging HTTP Interceptor
 * Logs all HTTP requests and responses for debugging
 */

import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, finalize } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!environment.features.enableLogging) {
      return next.handle(request);
    }

    const startTime = Date.now();
    const requestId = this.generateRequestId();

    console.log(`[${requestId}] ${request.method} ${request.url}`);
    if (request.body && request.method !== 'GET') {
      console.log(`[${requestId}] Request Body:`, request.body);
    }

    return next.handle(request).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          const duration = Date.now() - startTime;
          console.log(`[${requestId}] Response (${duration}ms):`, event.status, event.body);
        }
      }),
      finalize(() => {
        console.log(`[${requestId}] Request completed in ${Date.now() - startTime}ms`);
      })
    );
  }

  private generateRequestId(): string {
    return `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
