import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CodeGerationReportComponent } from './code-geration-report.component';

describe('CodeGerationReportComponent', () => {
  let component: CodeGerationReportComponent;
  let fixture: ComponentFixture<CodeGerationReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CodeGerationReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CodeGerationReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
