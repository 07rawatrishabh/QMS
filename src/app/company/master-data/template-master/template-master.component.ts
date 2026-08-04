import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

import { ApiService, PagedResult } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { AppDocument, Course, Curriculum } from '../../../models';

@Component({
  selector: 'app-template-master',
  templateUrl: './template-master.component.html',
  styleUrl: './template-master.component.scss',
})
export class TemplateMasterComponent implements OnInit {
  sops: AppDocument[] = [];
  curricula: Curriculum[] = [];
  courses: Course[] = [];

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() {
    forkJoin({
      sops: this.api.get<PagedResult<AppDocument>>('sops', { pageSize: 1000 }),
      curricula: this.api.get<Curriculum[]>('curricula'),
      courses: this.api.get<Course[]>('courses'),
    }).subscribe(({ sops, curricula, courses }) => {
      this.sops = sops.items;
      this.curricula = curricula;
      this.courses = courses;
    });
  }

  get executionTemplates() {
    return this.sops.filter((sop) => ['BMR Template', 'BPR Template', 'Form', 'Checklist'].includes(sop.document_type || '')).length;
  }

  get trainingRequired() {
    return this.sops.filter((sop) => sop.training_required).length;
  }

  get controlledCopyCount() {
    return this.sops.filter((sop) => sop.controlled_copy_required).length;
  }

  get printIssueCount() {
    return this.sops.filter((sop) => sop.print_issue_log_required).length;
  }

  get reviewDueSoon() {
    const now = new Date();
    const limit = new Date();
    limit.setDate(limit.getDate() + 30);

    return this.sops.filter((sop) => {
      if (!sop.review_due_on) return false;
      const reviewDate = new Date(sop.review_due_on);
      return reviewDate >= now && reviewDate <= limit;
    }).length;
  }
}
