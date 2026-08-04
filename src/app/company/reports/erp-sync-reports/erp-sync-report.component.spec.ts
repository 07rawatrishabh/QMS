import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ErpSyncReportComponent } from './erp-sync-report.component';

describe('ErpSyncReportComponent', () => {
  let component: ErpSyncReportComponent;
  let fixture: ComponentFixture<ErpSyncReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ErpSyncReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ErpSyncReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
