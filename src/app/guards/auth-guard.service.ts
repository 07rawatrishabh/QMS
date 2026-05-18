
import { CompanyLoginService } from "./../companylogin/service/companylogin.service";

import { Injectable } from "@angular/core";
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router
} from "@angular/router";
import { catchError, Observable, throwError } from "rxjs";
import { HttpRequest, HttpHandler, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { LocalService } from "../service/storage/local.service";
import { environment } from "src/environments/environment";

@Injectable()
export class AuthGuard implements CanActivate, HttpInterceptor {
  localData: any;

  constructor(private router: Router, private localStorageService: LocalService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<any> {

    return next.handle(request).pipe(catchError((err: HttpErrorResponse): any => {
      if (err.status === 401) {
        localStorage.clear();
        this.router.navigate(["./companylogin"]);
      } else {
        return throwError(err);
      }
    }));

  }


    navigateUser(roleId) {
    this.router.navigate(['welcome'])
  
  }

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | any {
    // alert("Activate")

    let currentUserId = this.localStorageService.getJsonValue(environment.typeDouble)?.id;
    if (state.url.toString().split("?")[0] == "./companylogin") {
      localStorage.clear();
      return true;
    } else if (currentUserId == undefined) {
      this.router.navigate(["./companylogin"]);
    }
    // else if (next.data['permissions'] == false) {
    //   return true;
    // } 
    else {
      let roleId = this.localStorageService.getJsonValue(environment.typeDouble)?.role_id;
      let childRoleId = this.localStorageService.getJsonValue(environment.typeDouble)?.role_id;
      // console.log("In auth guard", next.data['child_roles'], "---", childRoleId);

      if (state.url.toString().split("?")[0] == "./stock-report" && next.queryParams['id'] == undefined) {
        console.log(true);
        this.router.navigate(["./stock-report/factory-list"]);
      }
      else {
        let featureId = next.data['feature_id']
        console.log("IDDDDDDDDDDDDDDDD",featureId);
        let feature_access = this.localStorageService.getJsonValue(environment.typeDouble)?.accessData
        console.log("feaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",feature_access);
        if ([1, 2].includes(roleId)) {
          return true;
        }
        // If no feature_id is defined on the route, allow access only for roles 0, 1, 2, 3
        else if (featureId === undefined || featureId === null) {
          if ([0, 1, 2, 3].includes(roleId)) {
            return true;
          } else {
            this.navigateUser(roleId);
          }
        }
        else if (feature_access[featureId]) {
          if (feature_access[featureId].includes(childRoleId)) {
            return true
          }
          else {
            console.log("1stttcomesse")
            this.navigateUser(roleId)
          }
        }
        else {
            console.log("2222222222222222222222222stttcomesse")
          this.navigateUser(roleId)
        }
      }
      // else {

      //   if (roleId && next.data['roles']?.includes(parseInt(roleId))) {
      //     return true;
      //   }
      //   else if (childRoleId && next.data['child_roles']?.includes(parseInt(childRoleId))) {
      //     console.log("Child Role approved");
      //     return true;
      //   }
      //   else {
      //     localStorage.clear();
      //     this.router.navigate(["./companylogin"]);
      //   }
      // }
    }
  }
}
