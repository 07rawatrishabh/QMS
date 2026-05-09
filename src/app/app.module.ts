import { BrowserModule } from "@angular/platform-browser";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { HttpClientModule, HTTP_INTERCEPTORS } from "@angular/common/http";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { RouterModule } from "@angular/router";
import { ToastrModule } from "ngx-toastr";

import { AppRoutingModule } from "./app-routing.module";
import { AppComponent } from "./app.component";
import { FilterPipe } from "./common/filter.pipe";

import { LayoutComponent } from "./layout/layout.component";
import { HeaderComponent } from "./layout/header/header.component";
import { SidebarComponent } from "./layout/sidebar/sidebar.component";
import { FooterComponent } from "./layout/footer/footer.component";
import { CompanyHeaderComponent } from "./layout/company-header/company-header.component";

import { AuthGuard } from "./guards/auth-guard.service";
import { Globals } from "./globals";
import { NotfoundComponent } from "./notfound/notfound.component";
import { CompanyloginComponent } from "./companylogin/companylogin.component";

import { MultiFilterPipe } from "./common/multiFilter.pipe";
import { SortByPipe } from "./common/sortBy.pipe";
import { CustomDatePipe } from './pipe/custom.datepipe';
import { ShortNumberPipe } from "./pipe/short-number.pipe";

import { QmsModule } from "./qms.module";
import { ProcessBuilderComponent } from './process-builder/process-builder.component';
import { DragDropModule } from "@angular/cdk/drag-drop";

@NgModule({
  declarations: [
    AppComponent,
    LayoutComponent,
    HeaderComponent,
    SidebarComponent,
    FooterComponent,
    CompanyHeaderComponent,
    CompanyloginComponent,
    NotfoundComponent,
    FilterPipe,
    MultiFilterPipe,
    SortByPipe,
    CustomDatePipe,
    ShortNumberPipe,
    ProcessBuilderComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    RouterModule,
    AppRoutingModule,
    QmsModule,
    NgbModule,
    DragDropModule,
    ToastrModule.forRoot({
      timeOut: 3000,
      positionClass: "toast-top-right",
    })
  ],
  providers: [
    AuthGuard,
    Globals
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
