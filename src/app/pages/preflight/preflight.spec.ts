import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { STORE_FETCHER, StoreService } from '../../services/store.service';
import { createDemoStoreSnapshot, createJsonResponse } from '../../testing/demo-fixtures';
import { Preflight } from './preflight';

async function render(snapshot: object): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: STORE_FETCHER, useValue: async () => createJsonResponse(snapshot) },
    ],
  });
  await TestBed.inject(StoreService).ready;
  const fixture = TestBed.createComponent(Preflight);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const text = (el: Element) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
const rows = (el: Element) => Array.from(el.querySelectorAll('bx-status-row')).map(text);

describe('pre-flight page (F-117-T12)', () => {
  afterEach(() => localStorage.clear());

  it('says for each battery, drone and spare what the service answered, in words', async () => {
    const all = rows(await render(createDemoStoreSnapshot()));
    const row = (name: string) => all.find((one) => one.includes(name)) ?? '';
    expect(row('Pre-flight check')).toContain('Do not fly');
    expect(row('Battery #9')).toContain('Not charged');
    expect(row('Kestrel')).toContain('Do not fly');
    expect(row('Lumo F4')).toContain('None left');
    expect(row('Battery #6')).toBe('');
  });

  it('with an older service says that there is no answer, never that all is ready', async () => {
    const { preflight: _none, ...older } = createDemoStoreSnapshot();
    const el = await render(older);
    expect(rows(el)).toEqual([]);
    expect(text(el)).toContain('No pre-flight answer');
  });
});
