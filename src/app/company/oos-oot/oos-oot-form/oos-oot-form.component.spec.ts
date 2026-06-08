import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OosOotFormComponent } from './oos-oot-form.component';

describe('OosOotFormComponent', () => {
  let component: OosOotFormComponent;
  let fixture: ComponentFixture<OosOotFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OosOotFormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(OosOotFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
