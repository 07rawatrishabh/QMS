import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CapaDetailComponent } from './capa-detail.component';

describe('CapaDetailComponent', () => {
  let component: CapaDetailComponent;
  let fixture: ComponentFixture<CapaDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CapaDetailComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CapaDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
