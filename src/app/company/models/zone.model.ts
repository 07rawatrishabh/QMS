export interface ZoneRequest {
    success: number;
    data: Zone[];
}

export interface Zone {
    id: string;
    unique_id: string;
    name: string;
    country_id: number;
    country_code: string;
    states: number[];
    zone_history_id: string;
    createdAt: string;
    updatedAt: string;
}
