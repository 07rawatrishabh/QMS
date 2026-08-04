import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StockLocationsListComponent } from './stock-locations-list.component';

describe('StockLocationsListComponent', () => {
  let component: StockLocationsListComponent;
  let fixture: ComponentFixture<StockLocationsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StockLocationsListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StockLocationsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
