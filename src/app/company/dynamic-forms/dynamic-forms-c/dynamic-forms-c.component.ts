import { Component, OnInit, NgZone } from '@angular/core';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { environment } from 'src/environments/environment.prod';
import { ApiService } from "src/app/service/api-service/api-service.service";
import { Globals } from "./../../../globals";
import { ToastrService } from 'ngx-toastr';
import * as moment from "moment";
import { Router } from '@angular/router';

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
  selector: 'app-dynamic-forms-c',
  templateUrl: './dynamic-forms-c.component.html',
  styleUrls: ['./dynamic-forms-c.component.css']
})
export class DynamicFormsCComponent implements OnInit {
  formTitle: string = 'Untitled Form';
  // formDescription: string = '';
  formFields: FormField[] = [];
  loader = false;

  fieldTypes = [
    { value: 'text', label: 'Short Answer' },
    { value: 'textarea', label: 'Paragraph' },
    { value: 'radio', label: 'Multiple Choice' },
    { value: 'checkbox', label: 'Checkboxes' },
    { value: 'dropdown', label: 'Dropdown' },
    { value: 'date', label: 'Date' },
    { label: 'Image Upload', value: 'image' }
  ];

  isPreviewMode: boolean = false;
  submittedData: any = null;

  constructor(private apiService: ApiService,
    private toastr: ToastrService,
    private router: Router,
    private ngZone: NgZone) {

  }


  ngOnInit(): void {
    // Initialize with one field
    this.addField();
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
      field.value = reader.result as string;  // base64 image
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

  submitForm(): void {
    const formData: any = {
      title: this.formTitle,
      //description: this.formDescription,
      responses: {}
    };

    this.formFields.forEach(field => {
      if (field.required && !field.value) {
        alert(`Please fill in the required field: ${field.label}`);
        return;
      }
      formData.responses[field.id] = {
        question: field.label,
        answer: field.value
      };
    });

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


  exportFormJSON(): void {
    const formStructure = {
      title: this.formTitle,
      //  description: this.formDescription,
      fields: this.formFields.map(({ value, ...field }) => field)
    };

    this.loader = true;  // Start loader

    this.apiService.post(ENDPOINTS.dynamicform.saveForm, formStructure, true)
      .subscribe(
        (response: any) => {
          this.loader = false;
          console.log("phase 1");

          if (response.status === 200 && response.body.success === true) {
            console.log("phase 2");

            this.ngZone.run(() => this.router.navigate(['/list-form']));
            console.log("Form Saved:", response.body.data);
          } else {
            console.log("phase 3");
            this.toastr.error('Failed to save form.');
          }
        },
        (error) => {
          this.loader = false;
          console.error('Error saving form:', error);
          this.toastr.error('Internal Server Error while saving form.');
        }
      );
  }

}
