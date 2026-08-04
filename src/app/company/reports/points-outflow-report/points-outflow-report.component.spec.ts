import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PointsOutflowReportComponent } from './points-outflow-report.component';

describe('PointsOutflowReportComponent', () => {
  let component: PointsOutflowReportComponent;
  let fixture: ComponentFixture<PointsOutflowReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PointsOutflowReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PointsOutflowReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
