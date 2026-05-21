/**
 * @fileoverview Authentication HTTP Interceptor
 * Automatically adds JWT token to outgoing requests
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
import { catchError, retry } from 'rxjs/operators';
import { UserService } from '../../service/user.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private userService: UserService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.userService.getToken();

    // Clone request and add token if it exists
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request).pipe(
      // Retry failed requests (except auth failures)
      retry({
        count: 1,
        delay: (err: HttpErrorResponse) => {
          if (err.status === 401 || err.status === 403) {
            throw err;
          }
          return throwError(() => err);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Token expired or invalid - clear it
          this.userService.clearToken();
        }
        return throwError(() => error);
      })
    );
  }
}
