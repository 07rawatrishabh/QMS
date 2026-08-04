import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QualityEventListComponent } from './quality-event-list.component';

describe('QualityEventListComponent', () => {
  let component: QualityEventListComponent;
  let fixture: ComponentFixture<QualityEventListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QualityEventListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(QualityEventListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
