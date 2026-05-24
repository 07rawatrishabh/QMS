export interface SpecificationHeader {
  id?: string;
  specificationId: string;
  specificationName: string;
  specType: 'RM' | 'PM' | 'IP' | 'FG';
  materialProduct: string;
  materialCode: string;
  department: string;
  site: string;
}

export interface TestParameter {
  id?: string;
  testName: string;
  testCategory: 'Physical' | 'Chemical' | 'Microbial';
  limitType: 'Range' | 'Minimum' | 'Maximum' | 'Pass/Fail';
  lowerLimit?: number;
  upperLimit?: number;
  standardValue?: string;
  unit: string;
  testMethod: string;
  mandatory: boolean;
  sequenceNo: number;
}

export interface VersionControl {
  versionNumber: string;
  status: 'Draft' | 'Under Review' | 'Approved' | 'Obsolete';
  effectiveDate: string;
  reviewDate: string;
  supersedesVersion?: string;
}

export interface Stability {
  shelfLife?: string;
  storageCondition?: string;
  retestPeriod?: string;
}

export interface ApprovalWorkflow {
  preparedBy: string;
  preparedDate: string;
  reviewedBy?: string;
  reviewDate?: string;
  approvedBy?: string;
  approvalDate?: string;
  comments?: string;
}

export interface Specification {
  id?: string;
  header: SpecificationHeader;
  versionControl: VersionControl;
  testParameters: TestParameter[];
  stability?: Stability;
  approvalWorkflow?: ApprovalWorkflow;
  pharmacopoeia?: string;
  regulatoryMarket?: string;
  attachment?: string;
  createdBy?: string;
  createdOn?: string;
  modifiedBy?: string;
  modifiedOn?: string;
  changeReason?: string;
  esign_status?: number;
}
