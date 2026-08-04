import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResponseSubmittedComponent } from './response-submitted.component';

describe('ResponseSubmittedComponent', () => {
  let component: ResponseSubmittedComponent;
  let fixture: ComponentFixture<ResponseSubmittedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResponseSubmittedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResponseSubmittedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
