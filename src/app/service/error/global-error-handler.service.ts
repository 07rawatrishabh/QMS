import { ErrorHandler, Injectable, NgZone } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RuntimeConfigService } from '../config/runtime-config.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(
    private readonly snackBar: MatSnackBar,
    private readonly ngZone: NgZone,
    private readonly runtimeConfig: RuntimeConfigService
  ) {}

  handleError(error: unknown): void {
    if (!this.runtimeConfig.snapshot.production) {
      console.error(error);
    }

    this.ngZone.run(() => {
      this.snackBar.open(
        'An unexpected error occurred. Please retry. If the problem continues, contact support.',
        'Dismiss',
        { duration: 5000 }
      );
    });
  }
}
