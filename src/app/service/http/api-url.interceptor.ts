import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { RuntimeConfigService } from '../config/runtime-config.service';

export const apiUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const runtimeConfig = inject(RuntimeConfigService);
  const url = runtimeConfig.buildApiUrl(req.url);

  return next(url === req.url ? req : req.clone({ url }));
};
