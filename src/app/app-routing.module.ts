import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { CompanyloginComponent } from "./companylogin/companylogin.component";
import { AuthGuard } from "./guards/auth-guard.service";
import { NotfoundComponent } from "./notfound/notfound.component";
import { LayoutComponent } from "./layout/layout.component";
import { qmsRoutes } from "./qms-routes";

const routes: Routes = [
  { path: "", redirectTo: "qms/dashboard", pathMatch: "full" },
  {
    path: "companylogin",
    component: CompanyloginComponent,
    pathMatch: "full",
    data: { title: "QMS Enterprise :: Login", permissions: false },
  },
  {
    path: "",
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      ...qmsRoutes,
    ],
  },
  { path: "**", component: NotfoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
