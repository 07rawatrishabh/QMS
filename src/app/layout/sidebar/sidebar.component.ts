import { Component, OnInit } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { Globals } from 'src/app/globals';
import { LocalService } from "src/app/service/storage/local.service";
import { environment } from "src/environments/environment";
import { ENDPOINTS } from 'src/app/common/endpoints';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { ToastrService } from "ngx-toastr";
import { filter } from "rxjs/operators";

@Component({
  selector: "app-sidebar",
  templateUrl: "./sidebar.component.html",
  styleUrls: ["./sidebar.component.css"],
})
export class SidebarComponent implements OnInit {
  roleId: any;
  localData: any;
  hasSupplyChainModule = true;
  hasRewardsModule = true;
  userDetails: any;
  modulesList: any;
  allIds: any;
  moduleIds: any;
  permittedModulesList: any;
  hasDmsModule: Boolean = true
  hasSupplyChainModules: Boolean = true
  hasMakretingModule: Boolean = true
  hasLabModule: Boolean = true
  hasProductionModule: Boolean = true
  hasFactoryModule: Boolean = true
  access: any = {
    factory:false,
    production_panel : false,
    masters : false,
    reports : false,
    audit_logs : false
  }
  Location: any;
  childRoleId: any;

  constructor(public gloabl: Globals, private localStorageService: LocalService, private apiService: ApiService, private toastr: ToastrService, private router: Router) {
    this.userDetails = localStorageService.getJsonUserValue();
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.roleId = this.localData ? Number(this.localData["role_id"]) : undefined;
    this.childRoleId = this.localStorageService.getJsonValue(environment.typeDouble)?.role_id;
    this.Location = this.localStorageService.getJsonValue(environment.typeDouble)?.location_id;
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.getSideBarList();
  }

  collapseSidebar(): void {
    document.body.classList.add('sidebar-left-close');
  }

  ngOnInit() {
    this.getModules();

    // Auto-collapse sidebar when navigating to process-builder
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      if (e.urlAfterRedirects?.startsWith('/process-builder')) {
        document.body.classList.add('sidebar-left-close');
      }
    });

    // Also collapse immediately if already on process-builder on first load
    if (this.router.url?.startsWith('/process-builder')) {
      document.body.classList.add('sidebar-left-close');
    }


    //  this.hasFactoryModule =  this.hasModule(1);
    //  this.hasProductionModule =  this.hasModule(2);
    //  this.hasLabModule =  this.hasModule(3);
    //  this.hasMakretingModule =  this.hasModule(4);
    //  this.hasSupplyChainModules =  this.hasModule(5);
    //  this.hasDmsModule =  this.hasModule(6);
  }
  OpenSubSidebar(id: number, event?: Event) {
    event?.preventDefault();
    event?.stopPropagation();
    (event as any)?.stopImmediatePropagation?.();

    const currentElement = document.getElementById(`sideBar${id}`);
    if (!currentElement) return;

    const shouldOpen = !currentElement.classList.contains("highlight");

    // Check if current element is nested inside another highlighted element
    const isNested = (elem: Element, potentialParent: Element): boolean => {
      let parent = elem.parentElement;
      while (parent) {
        if (parent === potentialParent) return true;
        parent = parent.parentElement;
      }
      return false;
    };

    document.querySelectorAll(".sidebar .closeTab.highlight").forEach((element) => {
      if (element !== currentElement) {
        // Don't close parent menus of the current element, and don't close child menus
        const isParentOfCurrent = isNested(currentElement, element);
        const isChildOfCurrent = isNested(element, currentElement);
        
        if (!isParentOfCurrent && !isChildOfCurrent) {
          element.classList.remove("highlight");
          (element as HTMLElement).style.display = "";
        }
      }
    });

    currentElement.style.display = "";
    currentElement.classList.toggle("highlight", shouldOpen);
  }

  getModules() {

    this.apiService.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe((response: any) => {
      if (response.status == 200 && response.body.success == 1) {
        console.log(response);
        this.permittedModulesList = response.body.data;
        this.moduleIds = this.permittedModulesList.map((m: any) => m.id);
        this.localStorageService.setJsonValue(environment.typeDouble, this.localData);
      }
    }, error => {
      console.error(error);
    });
  }
  hasModule(...ids: number[]): Boolean {

    if (!this.moduleIds) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }



  getSideBarList() {
    this.apiService.get("company/sidebar-access", true).subscribe(
      (response: any) => {
        if (response.body.success == 1) {
        //    this.access = response.body.access
        // console.log("access", this.access)
        // this.localData["accessData"] = response.body.accessData;
        // this.localData["access"] = response.body.access;
        // console.log("LOCALDATAAAAAAAAAa",this.localData)
       
          console.log(response.body,"yogesh");
          this.access = response.body.access;
          console.log(this.access)
         this.localData["accessData"] = response.body.accessData;
          this.localStorageService.setJsonValue(environment.typeDouble, this.localData);
        } else {
          this.toastr.error(response.body.message);
        }
      },
      (error: any) => {
        console.error(error);
      }
    );
  }



}
