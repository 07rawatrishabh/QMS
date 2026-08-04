import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';
import { GLOBAL_CONSTANT } from 'src/globalConstant';

@Component({
  selector: 'app-e-sign',
  templateUrl: './e-sign.component.html',
  styleUrls: ['./e-sign.component.css']
})
export class ESignComponent implements OnInit {

  @Input() signData: any;
  @Output() closed = new EventEmitter<any>();

  showModal = false;
  loader = false;
  isSigned = false;
  submitted2 = false;
  showPassword = false;
  sign_error: any = null;
  signatureData: any = null;
  result: any;
  locationId: any;

  security_form: FormGroup;

  constructor(
    private apiService: ApiService,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private localStorageService: LocalService
  ) { 
    this.locationId =
      this.localStorageService.getJsonValue(environment.typeDouble)?.location_id;

    this.security_form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      remark: ['', [Validators.required, Validators.maxLength(50)]],
      signature_id: [''],
      process_id: [''],
      feature_id: [''],
      locationId: ['']
    });
  }

  ngOnInit(): void {
    if (this.signData) {
      this.getPendingSignatureDetails(this.signData);
    }
  }

  get f2() {
    return this.security_form.controls;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  trimLeading(value: string): string {
    return value?.trimStart();
  }

  getPendingSignatureDetails(signData: any) {
    this.loader = true;

    this.apiService
      .get(
        `signature/pending?processId=${signData.process_id}&featureId=${signData.feature_id}`,
        true
      )
      .subscribe(
        (response: any) => {
          this.loader = false;

          if (response.status === 200 && response.body.success === 1) {
            const featureData = response.body.data;

            if (featureData.ESignStatus === 1) {
              this.signatureData = featureData.pending_data;

              this.security_form.patchValue({
                signature_id: this.signatureData.sign_id,
                process_id: this.signatureData.process_id,
                feature_id: this.signData.feature_id
              });

              this.openESignForm();
            } else {
              this.toastr.success(response.body.message);
              this.closeESignForm();
            }
          } else {
            this.toastr.error(response.body.message);
            this.closeESignForm();
          }
        },
        (error) => {
          this.loader = false;
          this.toastr.error(error.error?.message || 'Error');
          this.closeESignForm();
        }
      );
  }

  openESignForm() {
    this.showModal = true;
  }

  close() {
    if (this.isSigned) return;
    this.resetForm();
    this.closeESignForm();
  }

  closeESignForm(data: any = null) {
    this.showModal = false;

    if (
      this.signData?.feature_id === GLOBAL_CONSTANT.FEATURES.REQUEST_CRYPTO_CODE ||
      this.signData?.feature_id === GLOBAL_CONSTANT.FEATURES.DOWNLOAD_CRYPTO_CODE
    ) {
      this.closed.emit(this.result);
    } else {
      this.closed.emit(data);
    }
  }

  recordSign() {
    this.submitted2 = true;
    this.sign_error = null;

    this.security_form.patchValue({
      remark: this.trimLeading(this.security_form.value.remark),
      locationId: this.locationId
    });

    if (this.security_form.invalid) return;

    this.loader = true;
    this.isSigned = true;

    this.apiService.post('signature/record/', this.security_form.value, true)
      .subscribe(
        (response: any) => {
          this.loader = false;
          this.isSigned = false;

          if (response.status === 200 && response.body.success === 1) {
            this.result = response.body?.esign_status;
            this.toastr.success(response.body.message);
            const remark = this.security_form.value.remark;
            this.resetForm();
            this.closeESignForm({ event: 'SIGNED', status: 2, reason: remark });
          } else {
            this.sign_error = response.body.message;
          }
        },
        (error) => {
          this.loader = false;
          this.isSigned = false;
          this.toastr.error(error.message);
        }
      );
  }

  rejectRequest() {
    this.submitted2 = true;
    this.sign_error = null;

    this.security_form.patchValue({
      remark: this.trimLeading(this.security_form.value.remark),
      locationId: this.locationId
    });

    if (this.security_form.invalid) return;

    this.loader = true;
    this.isSigned = true;

    this.apiService.post('signature/reject/', this.security_form.value, true)
      .subscribe(
        (response: any) => {
          this.loader = false;
          this.isSigned = false;

          if (response.status === 200 && response.body.success === 1) {
            this.toastr.success(response.body.message);
            const remark = this.security_form.value.remark;
            this.resetForm();
            this.closeESignForm({ event: 'REJECTED', status: 3, reason: remark });
          } else {
            this.sign_error = response.body.message;
          }
        },
        (error) => {
          this.loader = false;
          this.isSigned = false;
          this.toastr.error(error.message);
        }
      );
  }

  resetForm() {
    this.submitted2 = false;
    this.security_form.reset();
  }
}
