import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ControlledCopyService } from '../../../service/controlled-copy.service';
import { ControlledCopy, DistributionEvent } from '../../models/controlled-copy.model';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-controlled-copy-detail',
  templateUrl: './controlled-copy-detail.component.html',
  styleUrls: ['./controlled-copy-detail.component.scss']
})
export class ControlledCopyDetailComponent implements OnInit {
  copy: ControlledCopy | null = null;
  distributionHistory: DistributionEvent[] = [];
  isLoading = false;
  
  // Acknowledgment form
  showAcknowledgmentForm = false;
  acknowledgmentData = {
    acknowledgedBy: '',
    signature: '',
    notes: ''
  };

  // Recall form
  showRecallForm = false;
  recallData = {
    reason: '',
    notes: ''
  };

  // Return form
  showReturnForm = false;
  returnData = {
    returnedBy: '',
    reasonForReturn: '',
    conditionOfReturnedCopy: '',
    destroyedArchivedStatus: '',
    notes: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private controlledCopyService: ControlledCopyService,
    private snack: MatSnackBar,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCopy();
  }

  loadCopy(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.isLoading = true;
    this.controlledCopyService.getById(id).subscribe({
      next: (data) => {
        this.copy = data;
        this.distributionHistory = data.distributionHistory || [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading controlled copy:', error);
        this.snack.open('Error loading controlled copy', '', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  get acknowledgmentStatus(): string {
    if (!this.copy?.acknowledgementTracking) return 'Pending';
    return this.copy.acknowledgementTracking.acknowledgementStatus || 'Pending';
  }

  get isAcknowledged(): boolean {
    return this.acknowledgmentStatus === 'Acknowledged';
  }

  get canAcknowledge(): boolean {
    return this.copy?.statusControl.currentStatus === 'Active' && !this.isAcknowledged;
  }

  get canRecall(): boolean {
    return this.copy?.statusControl.currentStatus === 'Active';
  }

  get canReturn(): boolean {
    return this.copy?.statusControl.currentStatus === 'Active' || 
           this.copy?.statusControl.currentStatus === 'Recalled';
  }

  openAcknowledgmentForm(): void {
    this.showAcknowledgmentForm = true;
    this.acknowledgmentData = {
      acknowledgedBy: (() => {
        const u = this.auth.currentUser();
        return u ? `${u.firstName} ${u.lastName}`.trim() : '';
      })(),
      signature: '',
      notes: ''
    };
  }

  submitAcknowledgment(): void {
    if (!this.copy?.id || !this.acknowledgmentData.acknowledgedBy) {
      this.snack.open('Please fill required fields', '', { duration: 2500 });
      return;
    }

    this.controlledCopyService.acknowledge(this.copy.id, this.acknowledgmentData).subscribe({
      next: () => {
        this.snack.open('Acknowledgment recorded successfully', '', { duration: 2500 });
        this.showAcknowledgmentForm = false;
        this.loadCopy();
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Error recording acknowledgment', '', { duration: 3000 });
      }
    });
  }

  openRecallForm(): void {
    this.showRecallForm = true;
    this.recallData = { reason: '', notes: '' };
  }

  submitRecall(): void {
    if (!this.copy?.id || !this.recallData.reason) {
      this.snack.open('Please provide recall reason', '', { duration: 2500 });
      return;
    }

    if (!confirm('Are you sure you want to recall this controlled copy? This will notify the holder to return the copy.')) {
      return;
    }

    this.controlledCopyService.recall(this.copy.id).subscribe({
      next: () => {
        // Record distribution event
        this.controlledCopyService.recordDistributionEvent(this.copy!.id!, {
          eventType: 'Recalled',
          eventDate: new Date().toISOString(),
          performedBy: (() => { const u = this.auth.currentUser(); return u ? `${u.firstName} ${u.lastName}`.trim() : 'System'; })(),
          notes: this.recallData.notes
        }).subscribe();

        this.snack.open('Copy recalled successfully', '', { duration: 2500 });
        this.showRecallForm = false;
        this.loadCopy();
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Error recalling copy', '', { duration: 3000 });
      }
    });
  }

  openReturnForm(): void {
    this.showReturnForm = true;
    this.returnData = {
      returnedBy: '',
      reasonForReturn: '',
      conditionOfReturnedCopy: '',
      destroyedArchivedStatus: '',
      notes: ''
    };
  }

  submitReturn(): void {
    if (!this.copy?.id || !this.returnData.returnedBy) {
      this.snack.open('Please fill required fields', '', { duration: 2500 });
      return;
    }

    this.controlledCopyService.return(this.copy.id, this.returnData).subscribe({
      next: () => {
        this.snack.open('Copy return recorded successfully', '', { duration: 2500 });
        this.showReturnForm = false;
        this.loadCopy();
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Error recording return', '', { duration: 3000 });
      }
    });
  }

  cancelForm(): void {
    this.showAcknowledgmentForm = false;
    this.showRecallForm = false;
    this.showReturnForm = false;
  }

  editCopy(): void {
    if (this.copy?.id) {
      this.router.navigate(['/qms/controlled-copies', this.copy.id, 'edit']);
    }
  }

  exportCopy(): void {
    if (!this.copy?.id) return;

    this.controlledCopyService.export(this.copy.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Controlled_Copy_${this.copy!.copyDetails.controlledCopyNumber}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        this.snack.open('Error exporting copy', '', { duration: 3000 });
      }
    });
  }

  getEventIcon(eventType: string): string {
    const icons: Record<string, string> = {
      'Issued': 'send',
      'Acknowledged': 'check_circle',
      'Recalled': 'undo',
      'Returned': 'keyboard_return',
      'Destroyed': 'delete_forever',
      'Archived': 'archive'
    };
    return icons[eventType] || 'info';
  }

  getEventColor(eventType: string): string {
    const colors: Record<string, string> = {
      'Issued': '#1565c0',
      'Acknowledged': '#2e7d32',
      'Recalled': '#f57f17',
      'Returned': '#5e35b1',
      'Destroyed': '#c62828',
      'Archived': '#616161'
    };
    return colors[eventType] || '#757575';
  }
}
