import { Component, OnInit } from "@angular/core";
import { companylogin } from "./companylogin";
import { CompanyLoginService } from "./service/companylogin.service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormBuilder, NgForm, Validators } from "@angular/forms";
import * as $ from "jquery";
import { ToastrService } from "ngx-toastr";
import { ApiService } from "../service/api-service/api-service.service";
import { ReCaptchaV3Service } from "ng-recaptcha";
import * as CryptoJS from "crypto-js";
import { LocalService } from "../service/storage/local.service";
import { environment } from "src/environments/environment";

declare var Swiper: any; // not required
// import { SwiperComponent, SwiperDirective, SwiperConfigInterface, SwiperScrollbarInterface, SwiperPaginationInterface } from 'ngx-swiper-wrapper';

@Component({
  selector: "app-companylogin",
  templateUrl: "./companylogin.component.html",
  styleUrls: ["./companylogin.component.css"],
})
export class CompanyloginComponent implements OnInit {
  model: any = {};
  result: any = {};
  errors: any = null;
  loader: boolean = false;
  showPassword: boolean = false;

  isForgetPasswrod: boolean = false;

  currentUserId: any;

  forgetPasswordForm: any;

  submittedFP: boolean = false;

  public images = [
    {
      src: "../assets/images/Untitled-2.jpg",
    },
  ];
  localData: any;
  roleId;

  constructor(
    private toastr: ToastrService,
    private formBuilder: FormBuilder,
    public companyloginService: CompanyLoginService,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private router: Router,
    private recaptchaV3Service: ReCaptchaV3Service,
    private localStorageService: LocalService
  ) {
    this.localData = this.localStorageService.getJsonValue(
      environment.typeDouble
    );
    this.currentUserId = this.localData ? this.localData["id"] : undefined;
    this.roleId = this.localData ? this.localData["role_id"] : undefined;
  }

  ngOnInit() {
    this.forgetPasswordForm = this.formBuilder.group({
      email: [
        "",
        [
          Validators.required,
          Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$"),
        ],
      ],
    });

    if (this.currentUserId != undefined && this.currentUserId != null) {
      this.navigateUser(this.roleId);
    }
  }

  get fp() {
    return this.forgetPasswordForm.controls;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onLoadForgetPassword() {
    this.forgetPasswordForm.reset();
    this.isForgetPasswrod = true;
  }

  async onCancelForgetPassword() {
    this.submittedFP = false;
    this.forgetPasswordForm.reset();
    this.isForgetPasswrod = false;
  }

  // async onSignIn() {
  //   this.router.navigate(["sku"]);
  // }
  async onSubmitForgetPassword() {
    this.submittedFP = true;
    if (this.forgetPasswordForm.invalid) {
      return;
    }

    this.loader = true;

    // console.log(this.forgetPasswordForm.get("email").value)
    this.apiService
      .post("send-reset-password-link", {
        email: this.forgetPasswordForm.get("email").value,
      })
      .subscribe(
        (response: any) => {
          this.loader = false;
          if (response.body.success == 1) {
            this.isForgetPasswrod = false;
            this.onCancelForgetPassword();
          }

          if (response.status == 200 && response.body.success == 1) {
            this.toastr.success(response.body.message);
          } else {
            this.toastr.error(response.body.message);
          }
        },
        (err: any) => {
          console.log(err);
          this.loader = false;
          this.toastr.error(err.error.message);
        }
      );
  }

  async onSubmit(form: NgForm) {
    let f = form.value;

    this.recaptchaV3Service.execute("importantAction").subscribe(
      (token: string) => {
        this.loader = true;
        console.debug(`Token [${token}] generated`);
        this.companyloginService.companylogin(f).subscribe(
          (res: any) => {
            this.loader = false;
            // console.log(res);
            if (res["success"] == 1) {
              let info = res.versionDetails;
              try {
                // console.log("--info--", info.toString())
                let decryptedInfo: any = CryptoJS.AES.decrypt(
                  info,
                  environment.versionKey
                );
                this.result = JSON.parse(
                  decryptedInfo.toString(CryptoJS.enc.Utf8)
                );
                // console.log("decrypted info ", decryptedInfo.toString(CryptoJS.enc.Utf8), this.result)
              } catch (error) {
                console.log("---error---", error);
                localStorage.clear();
                this.errors = "Ops! Something went wrong! Please try again!";
                this.loader = false;
              }
              this.loader = false;
              console.log("companylogin details?....", this.result);

              let storageData = {
                id: this.result.id,
                companyRandom_id: this.result.random_id,
                "x-key": this.result.random_id,
                name: this.result.name,
                role_id: this.result.role_id,
                role_name: this.result.company_role?.name,
                location_id: this.result.location_id,
                is_third_party: this.result.location.is_third_party,
                email: this.result.email,
                location_code: "",
              };
              if (this.result.location) {
                storageData.location_code = this.result.location.unique_name;
              }

              this.localStorageService.setJsonValue(
                environment.typeDouble,
                storageData
              );

              localStorage.setItem("access_token", res.access_token);
              // let redirectURL = res.redirectURL;

              // window.location.href = redirectURL;
              console.log("user_role_id to get userRole", `${this.result.role_id}`);
              window.location.href = "./welcome";
              this.navigateUser(this.result.role_id);
            } else {
              localStorage.clear();
              this.errors = res["message"];
            }
          },
          (err) => {
            console.log("in errro", err);
            this.errors = err.error.message;
            this.loader = false;
          }
        );
      },
      (error: any) => {
        console.log(error);
      }
    );
  }

  navigateUser(roleId) {
    console.log("NACIAGGEGGEEE")
    if ([0, 1].includes(roleId)) {
      window.location.href = "./welcome";
    } else if ([2, 3].includes(roleId)) {
      window.location.href = "./welcome";
    } else if (this.result.role_id == 7) {
      window.location.href = "./welcome";
    } else if (this.result.role_id == 8) {
      window.location.href = "./welcome";
    } else if (this.result.role_id == 3) {
      window.location.href = "./welcome";
    } else if (this.result.role_id == 12) {
      window.location.href = "./welcome";
    } else if ([9].includes(roleId)) {
      window.location.href = "./welcome";
    } else if ([16].includes(roleId)) {
      window.location.href = "./welcome";
    } else if ([17, 18, 19, 20].includes(roleId)) {
      window.location.href = "./welcome";
    } else if (this.result.role_id == 26) {
      window.location.href = "./welcome"
    } else if (this.result.role_id == 30) {
      window.location.href = "./welcome"
    }
    else if ([24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 52].includes(roleId)) {
      window.location.href = "./welcome"
    }
    else {
      console.log("COMESSSSSSSSSSSSSSss")
      window.location.href = "./welcome";
    }
  }
}
