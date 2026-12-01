import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
}

export interface EquipmentItem {
  id: number;
  name: string;
  category: string;
  available: boolean;
}

export interface LoanRequest {
  equipmentId: number;
  startDate: string;
  endDate: string;
}

export interface Loan extends LoanRequest {
  id: number;
  userId: number;
}

/** Jedno miejsce wywołań HTTP. Daty jako 'YYYY-MM-DD', zakres półotwarty [od, do). */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  users(): Observable<User[]> {
    return this.http.get<User[]>('/api/users');
  }

  equipment(from: string, to: string): Observable<EquipmentItem[]> {
    return this.http.get<EquipmentItem[]>('/api/equipment', { params: { from, to } });
  }

  createLoan(userId: number, request: LoanRequest): Observable<Loan> {
    return this.http.post<Loan>('/api/loans', request, {
      headers: { 'X-User-Id': String(userId) },
    });
  }
}
