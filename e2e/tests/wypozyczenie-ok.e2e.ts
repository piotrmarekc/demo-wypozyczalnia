// risk: S-01 outcome (test-plan.md §3 etap 2) — pracownik wypożycza wolny egzemplarz, a lista
// od razu pokazuje go jako zajęty. Wzorzec dla kolejnych e2e (cookbook §6.3).
import { expect, test } from '@playwright/test';

import { countActiveLoansOf, dayFromToday, deleteLoansOf, EQUIPMENT, screenshotPath } from './support';

const EQ = EQUIPMENT.laptopDell1;

test.describe('S-01: wypożyczenie sprzętu na termin', () => {
  test.beforeEach(() => deleteLoansOf(EQ));
  test.afterEach(() => {
    deleteLoansOf(EQ);
    expect(countActiveLoansOf(EQ), 'sprzątanie po teście').toBe(0);
  });

  test('pracownik wypożycza wolny laptop i widzi go jako zajęty w tym terminie', async ({ page }) => {
    const from = dayFromToday(7);
    const to = dayFromToday(9);

    // Anna wybiera siebie i termin (najpierw „Do”, żeby zakres ani na chwilę nie był pusty).
    await page.goto('/');
    await page.getByRole('combobox', { name: /Kim jesteś/ }).selectOption({ label: 'Anna Kowalska' });
    await page.getByLabel('Do (dzień zwrotu').fill(to);
    await page.getByLabel('Od (pierwszy dzień)').fill(from);

    // Laptop jest wolny w tym terminie.
    const row = page.getByRole('row', { name: /Laptop Dell #1/ });
    await expect(row.getByRole('cell', { name: 'Dostępny', exact: true })).toBeVisible();

    // Wypożyczenie.
    await row.getByRole('button', { name: 'Wypożycz' }).click();

    // Wynik biznesowy: potwierdzenie, egzemplarz zajęty w tym terminie, jedno aktywne wypożyczenie w bazie.
    await expect(page.getByRole('status')).toHaveText('Wypożyczono: Laptop Dell #1');
    await expect(row.getByRole('cell', { name: 'Zajęty w tym terminie' })).toBeVisible();
    expect(countActiveLoansOf(EQ)).toBe(1);

    await page.screenshot({ path: screenshotPath('wypozyczenie-ok'), fullPage: true });
  });
});
