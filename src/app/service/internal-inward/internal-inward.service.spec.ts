import { TestBed } from '@angular/core/testing';

import { InternalInwardService } from './internal-inward.service';

describe('InternalInwardService', () => {
  let service: InternalInwardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InternalInwardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
