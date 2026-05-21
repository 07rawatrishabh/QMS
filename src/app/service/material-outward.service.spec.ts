import { TestBed } from '@angular/core/testing';

import { MaterialOutwardService } from '../../app/service/material-outward.service';

describe('MaterialOutwardService', () => {
  let service: MaterialOutwardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MaterialOutwardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
