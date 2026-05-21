/**
 * @fileoverview Training API Service
 * Handles all training-related API calls
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService } from './http-client.service';

export interface Training {
  id?: number;
  course_id: number;
  course_name?: string;
  user_id: number;
  user_name?: string;
  trained_date: string;
  certificate_path?: string;
  status?: string;
  organization_id?: number;
  created_at?: string;
}

export interface TrainingListResponse {
  total: number;
  items: Training[];
  page: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class TrainingService {
  private endpoint = '/trainings';

  constructor(private http: HttpClientService) {}

  listTrainings(
    page: number = 1,
    limit: number = 10,
    search?: string,
    organizationId?: number
  ): Observable<TrainingListResponse> {
    const params: any = { page, limit };
    if (search) params.search = search;
    if (organizationId) params.organization_id = organizationId;

    return this.http.get<TrainingListResponse>(
      this.endpoint,
      { params }
    ) as Observable<TrainingListResponse>;
  }

  getTrainingById(trainingId: number): Observable<Training> {
    return this.http.get<Training>(
      `${this.endpoint}/${trainingId}`
    ) as Observable<Training>;
  }

  createTraining(trainingData: Training): Observable<Training> {
    return this.http.post<Training>(
      this.endpoint,
      trainingData
    ) as Observable<Training>;
  }

  updateTraining(trainingId: number, trainingData: Partial<Training>): Observable<Training> {
    return this.http.put<Training>(
      `${this.endpoint}/${trainingId}`,
      trainingData
    ) as Observable<Training>;
  }

  deleteTraining(trainingId: number): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.endpoint}/${trainingId}`
    ) as Observable<{ deleted: boolean }>;
  }

  getTrainingsByUser(userId: number, page: number = 1): Observable<TrainingListResponse> {
    const params = { page, limit: 10, user_id: userId };
    return this.http.get<TrainingListResponse>(
      this.endpoint,
      { params }
    ) as Observable<TrainingListResponse>;
  }
}
