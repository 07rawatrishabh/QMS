import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-response-submitted',
  templateUrl: './response-submitted.component.html',
  styleUrls: ['./response-submitted.component.css']
})
export class ResponseSubmittedComponent implements OnInit {
 
  title: string;
  constructor() { }

  ngOnInit(): void {
    const nav = history.state;
    console.log("Form title:", nav?.title);
    this.title=nav?.title;

  }
  onSubmitAnother(): void {
    // Handle submit another response action
    console.log('Submit another response clicked');
  }

  onContactOwner(): void {
    // Handle contact form owner action
    console.log('Contact form owner clicked');
  }

  onTermsOfService(): void {
    // Handle terms of service action
    console.log('Terms of Service clicked');
  }

  onPrivacyPolicy(): void {
    // Handle privacy policy action
    console.log('Privacy Policy clicked');
  }

  onReport(): void {
    // Handle report action
    console.log('Report clicked');
  }
}