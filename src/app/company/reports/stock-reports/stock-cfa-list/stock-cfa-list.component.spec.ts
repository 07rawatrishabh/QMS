import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StockCfaListComponent } from './stock-cfa-list.component';

describe('StockCfaListComponent', () => {
  let component: StockCfaListComponent;
  let fixture: ComponentFixture<StockCfaListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StockCfaListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StockCfaListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
