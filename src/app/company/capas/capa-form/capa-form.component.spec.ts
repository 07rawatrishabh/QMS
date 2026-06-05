import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CapaFormComponent } from './capa-form.component';

describe('CapaFormComponent', () => {
  let component: CapaFormComponent;
  let fixture: ComponentFixture<CapaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CapaFormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CapaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
