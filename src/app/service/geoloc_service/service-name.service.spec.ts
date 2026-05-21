import { TestBed } from '@angular/core/testing';

import { GEOService } from './service-name.service';

describe('GEOService', () => {
  let service: GEOService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GEOService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
