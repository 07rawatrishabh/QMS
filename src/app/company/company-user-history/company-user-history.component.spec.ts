import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyUserHistoryComponent } from './company-user-history.component';

describe('CompanyUserHistoryComponent', () => {
  let component: CompanyUserHistoryComponent;
  let fixture: ComponentFixture<CompanyUserHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyUserHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompanyUserHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
