import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TimeoutError, catchError, throwError, timeout } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { RuntimeConfigService } from '../config/runtime-config.service';
import { SKIP_UNAUTHORIZED_REDIRECT } from './http-context.tokens';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const runtimeConfig = inject(RuntimeConfigService);
  const requestTimeoutMs = runtimeConfig.snapshot.requestTimeoutMs;

  return next(req).pipe(
    timeout(requestTimeoutMs),
    catchError((error: unknown) => {
      if (error instanceof TimeoutError) {
        return throwError(() =>
          new HttpErrorResponse({
            status: 408,
            statusText: 'Request Timeout',
            url: req.url,
            error: { message: `The request timed out after ${requestTimeoutMs} ms.` },
          })
        );
      }

      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 && !req.context.get(SKIP_UNAUTHORIZED_REDIRECT)) {
          auth.handleUnauthorized();
        }

        if (error.status === 0 && !error.error?.message) {
          return throwError(() =>
            new HttpErrorResponse({
              status: error.status,
              statusText: error.statusText || 'Network Error',
              url: error.url ?? req.url,
              headers: error.headers,
              error: { message: 'Unable to reach the API. Check the backend URL and network path.' },
            })
          );
        }
      }

      return throwError(() => error);
    })
  );
};
