import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CounterfeitDashboardComponent } from './counterfeit-dashboard.component';

describe('CounterfeitDashboardComponent', () => {
  let component: CounterfeitDashboardComponent;
  let fixture: ComponentFixture<CounterfeitDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CounterfeitDashboardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CounterfeitDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
