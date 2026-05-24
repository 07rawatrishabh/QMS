export interface ControlledCopy {
  id?: string;
  _id?: string;
  documentInfo: {
    documentNumber: string;
    documentTitle: string;
    documentType?: string;
    versionRevisionNumber?: string;
    effectiveDate?: string;
    reviewDueDate?: string;
  };
  copyDetails: {
    controlledCopyNumber: string;
    totalNoOfCopiesIssued?: number;
    copyIssuedTo: string;
    designationOfReceiver?: string;
    departmentLocation?: string;
    department?: string;
    issueDate?: string;
    expiryDate?: string;
  };
  acknowledgementTracking?: {
    receiverSignature?: string;
    issuedBy?: string;
    dateOfAcknowledgement?: string;
    modeOfDistribution?: string;
    acknowledgementStatus?: 'Pending' | 'Acknowledged' | 'Overdue';
    acknowledgedOn?: string;
    acknowledgedBy?: string;
  };
  returnRetrieval?: {
    returnDate?: string;
    returnedBy?: string;
    reasonForReturn?: string;
    conditionOfReturnedCopy?: string;
    destroyedArchivedStatus?: string;
  };
  statusControl: {
    currentStatus: 'Active' | 'Recalled' | 'Expired' | 'Superseded' | 'Obsolete';
    supersededBy?: string;
    remarksNotes?: string;
    returnDate?: string;
    returnedBy?: string;
    remarks?: string;
    qaApprovalSignature?: string;
  };
  distributionHistory?: DistributionEvent[];
  // E-Sign fields
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

export interface DistributionEvent {
  id?: string;
  eventType: 'Issued' | 'Acknowledged' | 'Recalled' | 'Returned' | 'Destroyed' | 'Archived';
  eventDate: string;
  performedBy: string;
  recipientName?: string;
  recipientSignature?: string;
  notes?: string;
  location?: string;
}
