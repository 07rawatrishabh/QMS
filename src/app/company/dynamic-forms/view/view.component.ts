import { Component, OnInit, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { ApiService } from "src/app/service/api-service/api-service.service";

import { ToastrService } from 'ngx-toastr';

interface FormField {
  id: string;
  type: 'text' | 'textarea' | 'radio' | 'checkbox' | 'dropdown' | 'date' | 'image';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  value?: any;
}

@Component({
  selector: 'app-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.css']
})
export class ViewComponent implements OnInit {
  formTitle: string = 'Untitled Form';
  formFields: FormField[] = [];
  loader = false;
  formId: string = '';

  fieldTypes = [
    { value: 'text', label: 'Short Answer' },
    { value: 'textarea', label: 'Paragraph' },
    { value: 'radio', label: 'Multiple Choice' },
    { value: 'checkbox', label: 'Checkboxes' },
    { value: 'dropdown', label: 'Dropdown' },
    { value: 'date', label: 'Date' },
    { label: 'Image Upload', value: 'image' }
  ];

  isPreviewMode: boolean = true;
  submittedData: any = null;

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {
    // Get form ID from route params
    this.route.params.subscribe(params => {
      this.formId = params['id'];
      if (this.formId) {
        this.loadFormById(this.formId);
      }
    });
  }

  loadFormById(id: string) {
    this.loader = true;

    this.apiService.get(`${ENDPOINTS.dynamicform.getform}/${id}`, true)
      .subscribe(
        (res: any) => {
          this.loader = false;

          if (res.status === 200 && res.body.success === true) {
            const data = res.body.data;

            // Extract form_schema which contains title and fields
            const formSchema = data.form_schema;

            this.formTitle = formSchema.title || data.form_name;
            this.formFields = formSchema.fields || [];

            // Ensure options array exists for relevant field types
            this.formFields.forEach(field => {
              if (['radio', 'checkbox', 'dropdown'].includes(field.type) && !field.options) {
                field.options = ['Option 1'];
              }
            });

            console.log('Form loaded:', this.formTitle, this.formFields);

          } else {
            this.toastr.error('Form not found!');
            this.router.navigate(['/vishal']);
          }
        },
        err => {
          this.loader = false;
          console.error(err);
          this.toastr.error('Error loading form.');
          this.router.navigate(['/vishal']);
        }
      );
  }

  addField(): void {
    const newField: FormField = {
      id: `field_${Date.now()}`,
      type: 'text',
      label: 'Question',
      placeholder: 'Your answer',
      required: false,
      options: ['Option 1']
    };
    this.formFields.push(newField);
  }

  onImageSelect(event: any, field: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      field.value = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeField(index: number): void {
    this.formFields.splice(index, 1);
  }

  duplicateField(index: number): void {
    const fieldCopy = JSON.parse(JSON.stringify(this.formFields[index]));
    fieldCopy.id = `field_${Date.now()}`;
    this.formFields.splice(index + 1, 0, fieldCopy);
  }

  moveFieldUp(index: number): void {
    if (index > 0) {
      [this.formFields[index], this.formFields[index - 1]] =
        [this.formFields[index - 1], this.formFields[index]];
    }
  }

  moveFieldDown(index: number): void {
    if (index < this.formFields.length - 1) {
      [this.formFields[index], this.formFields[index + 1]] =
        [this.formFields[index + 1], this.formFields[index]];
    }
  }

  addOption(field: FormField): void {
    if (!field.options) {
      field.options = [];
    }
    field.options.push(`Option ${field.options.length + 1}`);
  }

  removeOption(field: FormField, index: number): void {
    if (field.options && field.options.length > 1) {
      field.options.splice(index, 1);
    }
  }

  trackByIndex(index: number): number {
    return index;
  }

  trackById(index: number, field: FormField): string {
    return field.id;
  }

  togglePreview(): void {
    this.isPreviewMode = !this.isPreviewMode;
    this.submittedData = null;
  }

  onCheckboxChange(field: FormField, option: string, event: any): void {
    if (!field.value) {
      field.value = [];
    }

    if (event.target.checked) {
      field.value.push(option);
    } else {
      const index = field.value.indexOf(option);
      if (index > -1) {
        field.value.splice(index, 1);
      }
    }
  }

  submitForm(): void {
    const formData: any = {
      title: this.formTitle,
      responses: {}
    };

    let hasError = false;
    this.formFields.forEach(field => {
      if (field.required && !field.value) {
        this.toastr.warning(`Please fill in the required field: ${field.label}`);
        hasError = true;
        return;
      }
      formData.responses[field.id] = {
        question: field.label,
        answer: field.value
      };
    });

    if (hasError) return;

    this.submittedData = formData;
    console.log('Form submitted:', formData);
  }

  resetForm() {
    this.formFields.forEach(field => {
      if (field.type === 'checkbox') field.value = [];
      else field.value = field.type === 'image' ? null : '';
    });
    this.submittedData = null;
  }

  updateForm(): void {
    // Match the structure used when creating forms
    const formStructure = {
      title: this.formTitle,
      fields: this.formFields.map(({ value, ...field }) => field)
    };

    this.loader = true;

    // Use the same endpoint structure as your create form
    this.apiService.post(`${ENDPOINTS.dynamicform.update}/${this.formId}`, formStructure, true)
      .subscribe(
        (response: any) => {
          this.loader = false;

          if (response.status === 200 && response.body.success === true) {
            this.toastr.success('Form updated successfully!');
            this.ngZone.run(() => this.router.navigate(['/vishal']));
          } else {
            this.toastr.error('Failed to update form.');
          }
        },
        (error) => {
          this.loader = false;
          console.error('Error updating form:', error);
          this.toastr.error('Internal Server Error while updating form.');
        }
      );
  }

  cancelEdit(): void {
    this.router.navigate(['/list-form']);
  }
}