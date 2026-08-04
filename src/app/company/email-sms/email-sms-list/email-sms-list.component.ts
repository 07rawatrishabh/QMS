import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NgxPaginationModule } from 'ngx-pagination';
import { EmailSms, EmailSmsService } from '../../../service/email-sms.service';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-email-sms-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, MatIconModule, MatSnackBarModule, NgxPaginationModule],
  templateUrl: './email-sms-list.component.html',
  styleUrls: ['./email-sms-list.component.css']
})
export class EmailSmsListComponent implements OnInit {
  items: EmailSms[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';

  constructor(
    private service: EmailSmsService,
    public auth: AuthService,
    private snack: MatSnackBar
  ) { }

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getNotifications({ page: this.page, pageSize: this.pageSize, search: this.search })
      .subscribe(r => {
        this.items = r.items;
        this.total = r.total;
      });
  }

  onSearch() {
    this.page = 1;
    this.load();
  }

  onPageEvent(p: number) {
    this.page = p;
    this.load();
  }

  delete(id: number) {
    if (!confirm('Are you sure you want to delete this notification rule?')) return;
    this.service.delete(id).subscribe({
      next: () => {
        this.snack.open('Deleted successfully', '', { duration: 2000 });
        this.load();
      }
    });
  }
}
