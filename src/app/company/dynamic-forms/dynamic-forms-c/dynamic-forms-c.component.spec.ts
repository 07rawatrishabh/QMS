import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicFormsCComponent } from './dynamic-forms-c.component';

describe('DynamicFormsCComponent', () => {
  let component: DynamicFormsCComponent;
  let fixture: ComponentFixture<DynamicFormsCComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicFormsCComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicFormsCComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
