export interface TopPerformerRequest {
    zoneId: string[];
    timeKey: string;
}

export interface TopPerformerData {
    userId: string;
    name: string;
    role_id: number;
    totalSales: number;
}

export interface TopPerformerResponse {
    success: boolean;
    data: TopPerformerData[];
}

export interface ReturnsRequest {
    zoneIds: string[];
    timeKey: string;
}

export interface ReturnData {
    label: string;
    totalReturnAmount: number;
    totalReturnCount: number;
}

export interface ReturnsResponse {
    success: boolean;
    data: ReturnData[];
}

export interface LeadGenRequest {
    zoneId: string[];
    timeKey: string;
}

export interface LeadGenData {
    awareness: number;
    consideration: number;
    purchase: number;
    retention: number;
    advocacy: number;
}

export interface LeadGenResponse {
    success: boolean;
    data: LeadGenData;
}

export interface MeetingReportRequest {
    zoneId: string[];
    timeKey: string;
}

export interface MeetingReportData {
    userId: string;
    createdBy: string;
    totalScheduled: number;
    completed: number;
    successRate: number;
}

export interface MeetingReportResponse {
    success: boolean;
    data: MeetingReportData[];
}

export interface DistributorData {
    distributor_id: string;
    name: string;
    totalAmount: number;
}

export interface DistributorResponse {
    success: boolean;
    data: DistributorData[];
}

export interface TopProductData {
    product_id: string;
    product_name: string;
    quantity: number;
}

export interface TopProductResponse {
    success: boolean;
    data: TopProductData[];
}

export interface OutstandingRequest {
    zoneId: string[];
    timeKey: string;
}

export interface OutstandingDistributor {
    locationId: string;
    name: string;
    outstanding: number;
    daysOutstanding: number;
}

export interface OutstandingResponse {
    success: boolean;
    totalOutstanding: number;
    distributors: OutstandingDistributor[];
}
