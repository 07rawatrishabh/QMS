import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScadaPlcMesDashboardComponent } from './scada-plc-mes-dashboard.component';

describe('ScadaPlcMesDashboardComponent', () => {
  let component: ScadaPlcMesDashboardComponent;
  let fixture: ComponentFixture<ScadaPlcMesDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScadaPlcMesDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScadaPlcMesDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
