import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApprovalChainListComponent } from './approval-chain-list.component';

describe('ApprovalChainListComponent', () => {
  let component: ApprovalChainListComponent;
  let fixture: ComponentFixture<ApprovalChainListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApprovalChainListComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ApprovalChainListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
