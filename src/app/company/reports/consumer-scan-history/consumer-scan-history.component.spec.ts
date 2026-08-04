import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumerScanHistoryComponent } from './consumer-scan-history.component';

describe('ConsumerScanHistoryComponent', () => {
  let component: ConsumerScanHistoryComponent;
  let fixture: ComponentFixture<ConsumerScanHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsumerScanHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsumerScanHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
