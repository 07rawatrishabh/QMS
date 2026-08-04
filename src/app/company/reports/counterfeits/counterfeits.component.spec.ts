import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CounterfeitsComponent } from './counterfeits.component';

describe('CounterfeitsComponent', () => {
  let component: CounterfeitsComponent;
  let fixture: ComponentFixture<CounterfeitsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CounterfeitsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CounterfeitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
