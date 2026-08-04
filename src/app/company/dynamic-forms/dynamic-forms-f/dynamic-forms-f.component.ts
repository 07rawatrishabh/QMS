
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from "src/app/service/api-service/api-service.service";
import { ENDPOINTS } from 'src/app/common/endpoints';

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

interface FormStructure {
  title: string;
  description: string;
  fields: FormField[];
}

@Component({
  selector: 'app-dynamic-forms-f',
  templateUrl: './dynamic-forms-f.component.html',
  styleUrls: ['./dynamic-forms-f.component.css']
})
export class DynamicFormsFComponent implements OnInit {
  formId: string = '';
  formTitle: string = '';
  // formDescription: string = '';
  formFields: FormField[] = [];
  loader: boolean = false;
  submitting: boolean = false;
  formNotFound: boolean = false;
  formDataId: string = ''; // Store the actual form ID from API

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    // Get form ID from route params
    this.route.params.subscribe(params => {
      this.formId = params['id'];
      if (this.formId) {
        this.loadForm();
      } else {
        this.formNotFound = true;
        this.toastr.error('Form ID is missing.');
      }
    });
  }

  loadForm(): void {
    this.loader = true;

    // Adjust the endpoint as per your API structure
    const endpoint = `${ENDPOINTS.dynamicform.getform}/${this.formId}`;

    this.apiService.get(endpoint, true).subscribe(
      (response: any) => {
        this.loader = false;

        console.log('API Response:', response); // Debug log

        // Handle both direct response and nested response
        const responseData = response.body || response;

        if (responseData.success === true && responseData.data) {
          // Extract form_schema from the response
          const formSchema = responseData.data.form_schema;

          if (formSchema) {
            this.formTitle = formSchema.title || responseData.data.form_name || 'Untitled Form';
            //  this.formDescription = formSchema.description || '';

            // Initialize form fields with empty values
            this.formFields = formSchema.fields.map((field: FormField) => ({
              ...field,
              value: field.type === 'checkbox' ? [] : ''
            }));

            console.log('Form loaded:', this.formFields); // Debug log
          } else {
            this.formNotFound = true;
            this.toastr.error('Invalid form structure.');
          }
        } else {
          this.formNotFound = true;
          this.toastr.error('Form not found.');
        }
      },
      (error) => {
        this.loader = false;
        this.formNotFound = true;
        console.error('Error loading form:', error);
        this.toastr.error('Failed to load form. Please try again.');
      }
    );
  }

  onImageSelect(event: any, field: FormField): void {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      this.toastr.warning('Please select a valid image file.');
      return;
    }

    // Validate file size (e.g., max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      this.toastr.warning('Image size should not exceed 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      field.value = reader.result as string; // base64 image
    };
    reader.readAsDataURL(file);
  }

  onCheckboxChange(field: FormField, option: string, event: any): void {
    if (!Array.isArray(field.value)) {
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

  isCheckboxChecked(field: FormField, option: string): boolean {
    return Array.isArray(field.value) && field.value.includes(option);
  }

  validateForm(): boolean {
    for (const field of this.formFields) {
      if (field.required) {
        if (field.type === 'checkbox') {
          if (!Array.isArray(field.value) || field.value.length === 0) {
            this.toastr.error(`Please select at least one option for: ${field.label}`);
            return false;
          }
        } else if (!field.value || field.value === '') {
          this.toastr.error(`Please fill in the required field: ${field.label}`);
          return false;
        }
      }
    }
    return true;
  }

  submitForm(): void {
    if (!this.validateForm()) {
      return;
    }

    const formData: any = {
      formId: this.formId,
      title: this.formTitle,
      // description: this.formDescription,
      responses: {}
    };

    this.formFields.forEach(field => {
      formData.responses[field.id] = {
        question: field.label,
        answer: field.value,
        type: field.type
      };
    });

    this.submitting = true;

    // Adjust the endpoint as per your API structure
    this.apiService.post(ENDPOINTS.dynamicform.submitResponse, formData, true)
      .subscribe(
        (response: any) => {
          this.submitting = false;
          console.log('API Response -----1-rish'); // Debug log

          if (response.status === 200 && response.body.success === true) {
            console.log('API Response -----2-rish');

            this.toastr.success('Response submitted successfully.', 'Success');

            // Navigate to success page or reset form
            setTimeout(() => {
              this.router.navigate(
                ['/submitted-form'],
                { state: { title: this.formTitle } }
              );
            }, 1500);

          } else {
            console.log('API Response -----3-rish');

          }
        },
        (error) => {
          this.submitting = false;
          console.error('Error submitting form:', error);
          this.toastr.error('Internal Server Error while submitting form.');
        }
      );
  }

  resetForm(): void {
    this.formFields.forEach(field => {
      if (field.type === 'checkbox') {
        field.value = [];
      } else {
        field.value = field.type === 'image' ? null : '';
      }
    });
  }
}