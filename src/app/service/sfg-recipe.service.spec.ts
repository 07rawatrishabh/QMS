import { TestBed } from '@angular/core/testing';

import { SfgRecipeService } from './sfg-recipe.service';

describe('SfgRecipeService', () => {
  let service: SfgRecipeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SfgRecipeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
