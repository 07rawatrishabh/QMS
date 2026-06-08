import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OosOotListComponent } from './oos-oot-list.component';

describe('OosOotListComponent', () => {
  let component: OosOotListComponent;
  let fixture: ComponentFixture<OosOotListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OosOotListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(OosOotListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
