import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgMultiselectDropdownComponent } from './ng-multiselect-dropdown.component';

@NgModule({
  declarations: [NgMultiselectDropdownComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule
  ],
  exports: [
    NgMultiselectDropdownComponent,
    FormsModule
  ]
})
export class NgMultiselectDropdownModule { }
