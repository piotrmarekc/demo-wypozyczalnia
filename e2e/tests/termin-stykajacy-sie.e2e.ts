// risk: #3 (test-plan.md §2) — granica półotwartego zakresu [od, do): wypożyczenie zaczynające się
// w dniu zwrotu poprzedniego NIE koliduje (PRD US-01 AC).
import { expect, test } from '@playwright/test';

import {
  countActiveLoansOf,
  createLoanViaApi,
  dayFromToday,
  deleteLoansOf,
  EQUIPMENT,
  screenshotPath,
  USERS,
} from './support';

const EQ = EQUIPMENT.kameraSony1;

test.describe('S-01: zakresy półotwarte [od, do)', () => {
  test.beforeEach(() => deleteLoansOf(EQ));
  test.afterEach(() => {
    deleteLoansOf(EQ);
    expect(countActiveLoansOf(EQ), 'sprzątanie po teście').toBe(0);
  });

  test('wypożyczenie od dnia zwrotu poprzedniego przechodzi', async ({ page, request }) => {
    // Anna ma kamerę na 7.–10. dzień od dziś (zwrot 10. dnia).
    await createLoanViaApi(request, USERS.anna, EQ, dayFromToday(7), dayFromToday(10));

    // Jan chce ją od 10. dnia (dzień zwrotu Anny) do 12.
    await page.goto('/');
    await page.getByRole('combobox', { name: /Kim jesteś/ }).selectOption({ label: 'Jan Nowak' });
    await page.getByLabel('Do (dzień zwrotu').fill(dayFromToday(12));
    await page.getByLabel('Od (pierwszy dzień)').fill(dayFromToday(10));

    // Wynik biznesowy: kamera dostępna, wypożyczenie przyjęte, w bazie dwa aktywne wypożyczenia.
    const row = page.getByRole('row', { name: /Kamera Sony #1/ });
    await expect(row.getByRole('cell', { name: 'Dostępny', exact: true })).toBeVisible();
    await row.getByRole('button', { name: 'Wypożycz' }).click();
    await expect(page.getByRole('status')).toHaveText('Wypożyczono: Kamera Sony #1');
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(countActiveLoansOf(EQ)).toBe(2);

    await page.screenshot({ path: screenshotPath('termin-stykajacy-sie'), fullPage: true });
  });
});
