// risk: #2 (test-plan.md §2) — pracownik dostaje odmowę, ale UI jej nie pokazuje albo pokazuje
// sprzęt jako „Dostępny” obok komunikatu konfliktu. Także #1 od strony użytkownika: przegrany
// widzi czytelną odmowę 409, a w bazie zostaje jedno wypożyczenie.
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

const EQ = EQUIPMENT.projektor1;

test.describe('S-01: odmowa konfliktu terminów', () => {
  test.beforeEach(() => deleteLoansOf(EQ));
  test.afterEach(() => {
    deleteLoansOf(EQ);
    expect(countActiveLoansOf(EQ), 'sprzątanie po teście').toBe(0);
  });

  test('gdy ktoś inny wypożyczy projektor w nakładającym się terminie, pracownik widzi komunikat konfliktu', async ({
    page,
    request,
  }) => {
    // Jan otwiera listę: projektor jeszcze wolny w terminie 8.–11. dnia od dziś.
    await page.goto('/');
    await page.getByRole('combobox', { name: /Kim jesteś/ }).selectOption({ label: 'Jan Nowak' });
    await page.getByLabel('Do (dzień zwrotu').fill(dayFromToday(11));
    await page.getByLabel('Od (pierwszy dzień)').fill(dayFromToday(8));
    const row = page.getByRole('row', { name: /Projektor Epson #1/ });
    await expect(row.getByRole('cell', { name: 'Dostępny', exact: true })).toBeVisible();

    // W międzyczasie Anna wypożycza ten sam projektor na 7.–10. dzień (nakłada się na 8.–10.).
    await createLoanViaApi(request, USERS.anna, EQ, dayFromToday(7), dayFromToday(10));

    // Jan klika na nieaktualnej liście.
    await row.getByRole('button', { name: 'Wypożycz' }).click();

    // Wynik biznesowy: czytelna odmowa, lista nie przeczy odmowie, w bazie tylko wypożyczenie Anny.
    await expect(page.getByRole('alert')).toHaveText(
      'Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.',
    );
    await expect(row.getByRole('cell', { name: 'Zajęty w tym terminie' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveCount(0);
    expect(countActiveLoansOf(EQ)).toBe(1);

    await page.screenshot({ path: screenshotPath('konflikt-409'), fullPage: true });
  });
});
