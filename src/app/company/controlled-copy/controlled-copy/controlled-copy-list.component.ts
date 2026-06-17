import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ControlledCopyService } from '../../../service/controlled-copy.service';
import { ControlledCopy } from '../../models/controlled-copy.model';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-controlled-copy-list',
  templateUrl: './controlled-copy-list.component.html',
  styleUrls: ['./controlled-copy-list.component.scss']
})
export class ControlledCopyListComponent implements OnInit {
  controlledCopies: ControlledCopy[] = [];
  filteredCopies: ControlledCopy[] = [];
  isLoading = false;
  searchText = '';
  filterStatus = '';
  
  // Pagination
  pageSize = 10;
  currentPage = 1;
  totalRecords = 0;

  // E-Sign
  signData: any = null;
  roleId: number = parseInt(localStorage.getItem('roleId') || '0');

  // Table columns
  displayedColumns: string[] = [
    'documentNumber',
    'controlledCopyNumber',
    'copyIssuedTo',
    'issueDate',
    'currentStatus',
    'actions'
  ];

  constructor(
    private controlledCopyService: ControlledCopyService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadControlledCopies();
  }

  loadControlledCopies(): void {
    this.isLoading = true;
    this.controlledCopyService.getAll().subscribe(
      (data: ControlledCopy[]) => {
        this.controlledCopies = data;
        this.totalRecords = data.length;
        this.applyFilters();
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading controlled copies:', error);
        this.isLoading = false;
      }
    );
  }

  applyFilters(): void {
    this.filteredCopies = this.controlledCopies.filter(copy => {
      const matchesSearch = !this.searchText || 
        copy.documentInfo.documentNumber.toLowerCase().includes(this.searchText.toLowerCase()) ||
        copy.copyDetails.controlledCopyNumber.toLowerCase().includes(this.searchText.toLowerCase()) ||
        copy.copyDetails.copyIssuedTo.toLowerCase().includes(this.searchText.toLowerCase());

      const matchesStatus = !this.filterStatus || copy.statusControl.currentStatus === this.filterStatus;

      return matchesSearch && matchesStatus;
    });
  }

  onSearch(searchValue: string): void {
    this.searchText = searchValue;
    this.currentPage = 1;
    this.applyFilters();
  }

  onStatusFilter(status: string): void {
    this.filterStatus = status;
    this.currentPage = 1;
    this.applyFilters();
  }

  editCopy(id: string): void {
    this.router.navigate(['/qms/controlled-copies', id, 'edit']);
  }

  viewCopy(id: string): void {
    this.router.navigate(['/qms/controlled-copies', id]);
  }

  deleteCopy(id: string): void {
    if (confirm('Are you sure you want to delete this controlled copy?')) {
      this.controlledCopyService.delete(id).subscribe(
        () => {
          this.loadControlledCopies();
        },
        (error) => {
          console.error('Error deleting controlled copy:', error);
        }
      );
    }
  }

  recallCopy(id: string): void {
    if (confirm('Are you sure you want to recall this controlled copy?')) {
      this.controlledCopyService.recall(id).subscribe(
        () => {
          this.loadControlledCopies();
        },
        (error) => {
          console.error('Error recalling controlled copy:', error);
        }
      );
    }
  }

  get paginatedCopies(): ControlledCopy[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredCopies.slice(startIndex, startIndex + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredCopies.length / this.pageSize);
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  // E-Sign
  openEsignModal(copy: ControlledCopy): void {
    if (copy.pending_esign && copy.pendingesignId) {
      this.signData = {
        feature_id: GLOBAL_CONSTANT.FEATURES.CONTROLLED_COPIES,
        process_id: copy.pendingesignId,
      };
    }
  }

  onModalClosed(event: any): void {
    this.signData = null;
    this.loadControlledCopies();
  }
}
