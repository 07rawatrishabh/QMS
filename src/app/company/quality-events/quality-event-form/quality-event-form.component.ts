import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { generateDynamicId } from '../../../service/utils';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';

@Component({
  selector: 'app-quality-event-form',
  templateUrl: './quality-event-form.component.html',
})
export class QualityEventFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  aiOpen = false;
  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) { ctrl.patchValue(s.value); }
  }

  constructor(private fb: FormBuilder, private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar, private _ai: AiAssistantService) {
    this.form = this.fb.group({ event_id: [{ value: '', disabled: false }], title: ['', Validators.required], description: ['', Validators.required], event_type: ['', Validators.required] });
  }
  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.api.get<any>(`quality-events/${this.id}`).subscribe((item) => this.form.patchValue(item));
    } else {
      this.form.patchValue({ event_id: generateDynamicId('QE') });
    }
  }
  submit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const req = this.isEdit ? this.api.put(`quality-events/${this.id}`, this.form.value) : this.api.post('quality-events', this.form.value);
    req.subscribe({
      next: () => {
        this.snack.open('Saved', '', { duration: 2000 });
        this.router.navigate(['/qms/quality-events']);
      },
      error: e => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      'title': 'Title',
      'description': 'Description',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
