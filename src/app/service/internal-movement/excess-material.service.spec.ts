import { TestBed } from '@angular/core/testing';

import { ExcessMaterialService } from './excess-material.service';

describe('ExcessMaterialService', () => {
  let service: ExcessMaterialService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExcessMaterialService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
