import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';

const USERS = [
  { id: 1, name: 'Anna Kowalska' },
  { id: 2, name: 'Jan Nowak' },
];

const EQUIPMENT = [
  { id: 1, name: 'Projektor Epson #1', category: 'projektor', available: false },
  { id: 2, name: 'Laptop Dell #1', category: 'laptop', available: true },
];

const CONFLICT_DETAIL =
  'Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let http: HttpTestingController;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    http = TestBed.inject(HttpTestingController);
    el = fixture.nativeElement as HTMLElement;

    http.expectOne('/api/users').flush(USERS);
    http.expectOne((req) => req.url === '/api/equipment').flush(EQUIPMENT);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('renders users and equipment with availability', () => {
    expect(el.querySelector('select')?.textContent).toContain('Anna Kowalska');
    const rows = el.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Projektor Epson #1');
    expect(rows[0].textContent).toContain('Zajęty w tym terminie');
    expect(rows[1].textContent).toContain('Dostępny');
  });

  it('shows the 409 detail in an alert after a conflicting loan', async () => {
    const select = el.querySelector('select') as HTMLSelectElement;
    select.value = '2';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    (el.querySelector('tbody tr button') as HTMLButtonElement).click();

    const req = http.expectOne('/api/loans');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-User-Id')).toBe('2');
    expect(req.request.body.equipmentId).toBe(1);
    req.flush({ status: 409, detail: CONFLICT_DETAIL }, { status: 409, statusText: 'Conflict' });

    // Po odmowie lista dostępności jest pobierana ponownie, a komunikat zostaje.
    http
      .expectOne((r) => r.url === '/api/equipment')
      .flush([{ ...EQUIPMENT[0], available: false }, EQUIPMENT[1]]);
    await fixture.whenStable();

    expect(el.querySelector('[role=alert]')?.textContent).toContain(CONFLICT_DETAIL);
    expect(el.querySelector('tbody tr')?.textContent).toContain('Zajęty w tym terminie');
  });
});
