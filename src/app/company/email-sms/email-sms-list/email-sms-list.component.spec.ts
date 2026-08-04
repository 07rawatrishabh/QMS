import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailSmsListComponent } from './email-sms-list.component';

describe('EmailSmsListComponent', () => {
  let component: EmailSmsListComponent;
  let fixture: ComponentFixture<EmailSmsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailSmsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmailSmsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
