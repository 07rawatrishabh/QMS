import { TestBed } from '@angular/core/testing';

import { SfgStorageService } from './sfg-storage.service';

describe('SfgStorageService', () => {
  let service: SfgStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SfgStorageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
