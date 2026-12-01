import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

import { ApiService, EquipmentItem, User } from './api.service';

/** Data lokalna jako 'YYYY-MM-DD' (bez przesunięcia do UTC). */
function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function errorDetail(error: unknown): string {
  if (error instanceof HttpErrorResponse && typeof error.error?.detail === 'string') {
    return error.error.detail;
  }
  return 'Nie udało się połączyć z serwerem. Spróbuj ponownie.';
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly api = inject(ApiService);

  protected readonly today = isoDate(new Date());
  protected readonly users = signal<User[]>([]);
  protected readonly equipment = signal<EquipmentItem[]>([]);
  protected readonly userId = signal<number | null>(null);
  protected readonly from = signal(this.today);
  protected readonly to = signal(isoDate(addDays(new Date(), 1)));
  protected readonly success = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.api.users().subscribe({
      next: (users) => this.users.set(users),
      error: (e) => this.error.set(errorDetail(e)),
    });
    this.loadEquipment();
  }

  protected selectUser(value: string): void {
    this.userId.set(value ? Number(value) : null);
  }

  protected setFrom(value: string): void {
    this.from.set(value);
    this.loadEquipment();
  }

  protected setTo(value: string): void {
    this.to.set(value);
    this.loadEquipment();
  }

  protected rent(item: EquipmentItem): void {
    const userId = this.userId();
    if (userId === null) {
      return;
    }
    this.success.set(null);
    this.error.set(null);
    this.api
      .createLoan(userId, { equipmentId: item.id, startDate: this.from(), endDate: this.to() })
      .subscribe({
        next: () => {
          this.success.set(`Wypożyczono: ${item.name}`);
          this.loadEquipment();
        },
        error: (e) => {
          // Konflikt oznacza, że lista jest nieaktualna: odśwież ją, a komunikat ustaw po tym.
          if (e instanceof HttpErrorResponse && e.status === 409) {
            this.loadEquipment();
          }
          this.error.set(errorDetail(e));
        },
      });
  }

  private loadEquipment(): void {
    // Daty ISO porównują się poprawnie jako tekst.
    if (!this.from() || !this.to() || this.to() <= this.from()) {
      this.equipment.set([]);
      this.error.set('Data zwrotu musi być późniejsza niż data wypożyczenia.');
      return;
    }
    this.error.set(null);
    this.api.equipment(this.from(), this.to()).subscribe({
      next: (items) => this.equipment.set(items),
      error: (e) => this.error.set(errorDetail(e)),
    });
  }
}
