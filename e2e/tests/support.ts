import { execFileSync } from 'node:child_process';
import path from 'node:path';

import { APIRequestContext, expect } from '@playwright/test';

/** Data lokalna 'YYYY-MM-DD' przesunięta o `days` od dziś (zawsze przyszłość: od >= dziś). */
export function dayFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Usuwa wypożyczenia jednego egzemplarza w bazie z docker compose; rzuca wyjątek, gdy psql zawiedzie. */
export function deleteLoansOf(equipmentId: number): void {
  execFileSync('docker', [
    'exec',
    'wypozyczalnia-db',
    'psql',
    '-U',
    'wypozyczalnia',
    '-v',
    'ON_ERROR_STOP=1',
    '-c',
    `DELETE FROM loan WHERE equipment_id = ${Number(equipmentId)}`,
  ]);
}

export function countActiveLoansOf(equipmentId: number): number {
  const out = execFileSync('docker', [
    'exec',
    'wypozyczalnia-db',
    'psql',
    '-U',
    'wypozyczalnia',
    '-tA',
    '-c',
    `SELECT count(*) FROM loan WHERE equipment_id = ${Number(equipmentId)} AND returned_at IS NULL`,
  ]);
  return Number(out.toString().trim());
}

/** Przygotowanie danych przez API (szybciej i pewniej niż klikanie): wypożyczenie innego pracownika. */
export async function createLoanViaApi(
  request: APIRequestContext,
  userId: number,
  equipmentId: number,
  startDate: string,
  endDate: string,
): Promise<void> {
  const res = await request.post('/api/loans', {
    headers: { 'X-User-Id': String(userId) },
    data: { equipmentId, startDate, endDate },
  });
  expect(res.status(), 'przygotowanie: wypożyczenie przez API').toBe(201);
}

export function screenshotPath(name: string): string {
  return path.resolve(__dirname, '../../demo/screenshots', `06-e2e-${name}.png`);
}

// Identyfikatory z danych startowych (V2__dane_startowe.sql).
export const USERS = { anna: 1, jan: 2 } as const;
export const EQUIPMENT = { projektor1: 1, laptopDell1: 3, kameraSony1: 6 } as const;
