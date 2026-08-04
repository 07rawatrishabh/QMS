import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicFormsFComponent } from './dynamic-forms-f.component';

describe('DynamicFormsFComponent', () => {
  let component: DynamicFormsFComponent;
  let fixture: ComponentFixture<DynamicFormsFComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicFormsFComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicFormsFComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
