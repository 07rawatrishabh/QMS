import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailSmsFormComponent } from './email-sms-form.component';

describe('EmailSmsFormComponent', () => {
  let component: EmailSmsFormComponent;
  let fixture: ComponentFixture<EmailSmsFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailSmsFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmailSmsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
