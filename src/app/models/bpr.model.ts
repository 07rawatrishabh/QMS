export interface AvailableBMR {
  id: number;
  batch_no: string;
  actual_qty: number;
  product: {
    id: number;
    name: string;
  };
}

export interface BPRListItem {
  id: number;
  bpr_no: string;
  batch_no: string;
  product: {
    name: string;
  };
  packaging_date: string;
  status: string;
}

export interface BPR {
  id: number;
  bpr_no: string;
  bmr_id: number;
  batch_no: string;
  product_id: number;
  available_qty: number;
  packaging_date: string;
  status: string;
  remarks?: string;
  materials: any[];
  processSteps: any[];
  total_packed_qty: number;
  rejected_qty: number;
  balance_qty: number;
  label_verified: boolean;
  batch_no_matches: boolean;
  expiry_date_correct: boolean;
}
