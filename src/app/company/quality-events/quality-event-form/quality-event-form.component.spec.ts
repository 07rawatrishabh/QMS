import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QualityEventFormComponent } from './quality-event-form.component';

describe('QualityEventFormComponent', () => {
  let component: QualityEventFormComponent;
  let fixture: ComponentFixture<QualityEventFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QualityEventFormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(QualityEventFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
