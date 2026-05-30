import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  OnInit,
  OnChanges,
  SimpleChanges,
  ViewChild,
  HostListener
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DropdownPosition, NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'app-ng-multiselect-dropdown',
  templateUrl: './ng-multiselect-dropdown.component.html',
  styleUrls: ['./ng-multiselect-dropdown.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgMultiselectDropdownComponent),
      multi: true
    }
  ]
})
export class NgMultiselectDropdownComponent implements OnInit, OnChanges, ControlValueAccessor {
  @ViewChild('select') selectComponent!: NgSelectComponent;

  @Input() data: any[] = [];
  @Input() settings: any = {};
  private _placeholder: string = '---Select---';
  @Input() set placeholder(value: string) {
    this._placeholder = value || '---Select---';
  }
  get placeholder(): string {
    return this._placeholder;
  }
  @Input() disabled = false;
  @Input() dropdownPosition: DropdownPosition = 'auto';
  @Input() appendTo: string = '';

  @Output() onSelect = new EventEmitter<any>();
  @Output() onDeSelect = new EventEmitter<any>();
  @Output() onSelectAll = new EventEmitter<any>();
  @Output() onDeSelectAll = new EventEmitter<any>();
  @Output() onDropDownClose = new EventEmitter<any>();

  value: any = [];
  mergedSettings: any = {};
  defaultSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'text',
    allowSearchFilter: false,
    searchPlaceholderText: 'Search',
    itemsShowLimit: 9999,
    enableCheckAll: true,
    selectAllText: 'Select All',
    unSelectAllText: 'DeSelect All'
  };

  private onChange = (_: any) => { };
  private onTouched = () => { };

  ngOnInit(): void {
    this.mergeSettings();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['settings']) {
      this.mergeSettings();
    }
  }

  @HostListener('window:scroll', ['$event'])
  onWindowScroll() {
    if (this.selectComponent?.isOpen) {
      this.selectComponent.close();
    }
  }

  private mergeSettings() {
    this.mergedSettings = { ...this.defaultSettings, ...this.settings };
  }

  private isSingleSelection(): boolean {
    return this.settings?.singleSelection ?? this.mergedSettings?.singleSelection ?? this.defaultSettings.singleSelection;
  }

  writeValue(value: any): void {
    if (this.isSingleSelection() && Array.isArray(value)) {
      this.value = value.length > 0 ? value[0] : null;
    } else {
      this.value = value ? value : (this.isSingleSelection() ? null : []);
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean) {
    this.disabled = isDisabled;
  }

  // Called when an option row is clicked in the dropdown
  handleOptionClick(event: MouseEvent, item: any) {
    event.preventDefault();
    event.stopPropagation();
    this.toggleItem(item);

    if (this.mergedSettings.singleSelection || this.mergedSettings.closeDropDownOnSelection) {
      this.selectComponent.close();
    }
  }

  // Called when the 'x' on a selected tag is clicked
  onClearClick(event: MouseEvent, item: any, clearFn: Function) {
    event.preventDefault();
    event.stopPropagation();
    if (clearFn) {
      clearFn(item); // Update ng-select internal state, which triggers onModelChange automatically
    } else {
      this.removeItem(item); // Fallback
    }
  }

  toggleItem(item: any) {
    if (this.isSingleSelection()) {
      const isSelected = this.value && this.value[this.mergedSettings.idField] === item[this.mergedSettings.idField];
      if (isSelected) {
        this.value = null;
        this.onDeSelect.emit(item);
        this.onChange([]);
      } else {
        this.value = item;
        this.onSelect.emit(item);
        this.onChange([item]);
      }
    } else {
      const exists = (this.value || []).some((v: any) => v[this.mergedSettings.idField] === item[this.mergedSettings.idField]);
      if (exists) {
        this.removeItem(item);
        return;
      } else {
        this.value = [...(this.value || []), item];
        this.onSelect.emit(item);
      }
      this.onChange(this.value);
    }
  }

  removeItem(item: any) {
    if (this.isSingleSelection()) {
      this.value = null;
      this.onChange([]);
    } else {
      this.value = (this.value || []).filter((v: any) => v[this.mergedSettings.idField] !== item[this.mergedSettings.idField]);
      this.onChange(this.value);
    }
    this.onDeSelect.emit(item);
  }

  onModelChange(value: any) {
    this.value = value;
    if (this.isSingleSelection()) {
      if (value) {
        this.onChange([value]);
        this.onSelect.emit(value);
      } else {
        this.onChange([]);
        this.onDeSelectAll.emit();
      }
    } else {
      this.onChange(value);
      if (Array.isArray(value)) {
        // Ideally calculate what changed, but for now allow generic change
        this.onSelect.emit(value);
      }
    }
  }

  onContainerClear() {
    this.value = this.isSingleSelection() ? null : [];
    this.onChange([]);
    this.onDeSelectAll.emit(this.value);
  }

  isAllSelected(): boolean {
    if (!this.data || this.data.length === 0) return false;
    return (this.value || []).length === this.data.length;
  }

  toggleSelectAll() {
    if (this.isAllSelected()) {
      this.value = [];
      this.onDeSelectAll.emit([]);
    } else {
      this.value = [...this.data];
      this.onSelectAll.emit(this.value);
    }
    this.onChange(this.value);
  }
}
