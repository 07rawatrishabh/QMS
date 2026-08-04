import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplyChainReportComponent } from './supply-chain-report.component';

describe('SupplyChainReportComponent', () => {
  let component: SupplyChainReportComponent;
  let fixture: ComponentFixture<SupplyChainReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupplyChainReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupplyChainReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
