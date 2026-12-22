import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

async function open(url: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  harness.detectChanges();
  return harness.routeNativeElement as HTMLElement;
}

describe('battery list and detail route (F-025-T03)', () => {
  it('lists the registry batteries, each linking to its detail route', async () => {
    const el = await open('/batteries');
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/batteries/bat-1');
    expect(hrefs).toContain('/batteries/bat-2');
    expect(el.textContent).toContain('Tattu R-Line 4S 1300mAh');
    expect(hrefs).not.toContain('/batteries/bat-6');
  });

  it('draws each cell as a line chart series with the retirement band (F-025-T04)', async () => {
    const el = await open('/batteries/bat-1');
    const text = (el.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('Battery #1');
    const chart = el.querySelector('bx-line-chart');
    expect(chart).toBeTruthy();
    const legend = Array.from(chart!.querySelectorAll('li')).map((li) => li.textContent?.trim());
    expect(legend).toEqual([
      'Cell 14.6 mΩ',
      'Cell 24.7 mΩ',
      'Cell 34.5 mΩ',
      'Cell 44.9 mΩ',
      'Retire above 12 mΩ',
    ]);
    const cell1 = Array.from(chart!.querySelectorAll('tr'))
      .filter((tr) => tr.querySelector('th')?.textContent?.trim() === 'Cell 1')
      .map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => td.textContent?.trim()));
    expect(cell1).toEqual([
      ['0', '4.1'],
      ['12', '4.6'],
    ]);
  });

  it('says so for a battery with no reading', async () => {
    const el = await open('/batteries/bat-2');
    expect(el.textContent).toContain('No resistance reading yet');
    expect(el.querySelectorAll('li:not(app-nav li)')).toHaveLength(0);
  });

  it('says so for an unknown battery', async () => {
    const el = await open('/batteries/nope');
    expect(el.textContent).toContain('Battery not found');
  });
});
