import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApprovalChainFormComponent } from './approval-chain-form.component';

describe('ApprovalChainFormComponent', () => {
  let component: ApprovalChainFormComponent;
  let fixture: ComponentFixture<ApprovalChainFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApprovalChainFormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ApprovalChainFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
