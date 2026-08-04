import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicFormsLComponent } from './dynamic-forms-l.component';

describe('DynamicFormsLComponent', () => {
  let component: DynamicFormsLComponent;
  let fixture: ComponentFixture<DynamicFormsLComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicFormsLComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicFormsLComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
