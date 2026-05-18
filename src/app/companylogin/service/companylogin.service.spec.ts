import { TestBed } from '@angular/core/testing';

import { CompanyLoginService } from './../service/companylogin.service';	

describe('CompanyLoginService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: CompanyLoginService = TestBed.get(CompanyLoginService);
    expect(service).toBeTruthy();
  });
});
