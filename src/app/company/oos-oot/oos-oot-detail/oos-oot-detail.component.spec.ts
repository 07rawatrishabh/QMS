import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OosOotDetailComponent } from './oos-oot-detail.component';

describe('OosOotDetailComponent', () => {
  let component: OosOotDetailComponent;
  let fixture: ComponentFixture<OosOotDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OosOotDetailComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(OosOotDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
