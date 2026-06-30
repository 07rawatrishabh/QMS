import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MbrService } from '../../../service/mbr.service';

@Component({
  selector: 'app-mbr-form',
  templateUrl: './mbr-form.component.html',
  styleUrls: ['./mbr-form.component.scss'],
})
export class MbrFormComponent implements OnInit {
  form: FormGroup;
  id: number | null = null;
  isEdit = false;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private mbr: MbrService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
  ) {
    this.form = this.fb.group({
      title:          ['', Validators.required],
      product_id:     [''],
      recipe_id:      [''],
      description:    [''],
      effective_from: [''],
      effective_to:   [''],
    });
  }

  ngOnInit() {
    const paramId = this.route.snapshot.paramMap.get('id');
    if (!paramId || paramId === 'new') {
      this.router.navigate(['/process-builder']);
      return;
    }

    if (paramId && paramId !== 'new') {
      this.router.navigate(['/process-builder'], { queryParams: { mbrId: parseInt(paramId, 10) } });
      return;
    }
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const payload = this.form.getRawValue();

    const req = this.isEdit
      ? this.mbr.update(this.id!, payload)
      : this.mbr.create(payload);

    req.subscribe({
      next: (res: any) => {
        this.snack.open(this.isEdit ? 'MBR updated' : 'MBR created', '', { duration: 2500 });
        this.router.navigate(['/qms/mbr', res.id || this.id]);
      },
      error: e => {
        this.snack.open(e.error?.message || 'Save failed', '', { duration: 3500 });
        this.saving = false;
      },
    });
  }

  cancel() {
    this.router.navigate(['/qms/mbr']);
  }
}
