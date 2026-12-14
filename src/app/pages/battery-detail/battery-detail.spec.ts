import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

// The footer pulls in the RunAnywhere SDK, which does not load under the unit runner; these pages never call it.
vi.mock('@runanywhere/web-llamacpp', () => ({
  ToolCalling: {},
  getNumberArg: () => 0,
  LlamaCPP: {},
  VLMWorkerBridge: {},
  TextGeneration: {},
}));
vi.mock('@runanywhere/web', () => ({
  RunAnywhere: { initialize: () => new Promise(() => undefined) },
  SDKEnvironment: {},
  LLMFramework: {},
  ModelManager: {},
  ModelCategory: {},
  SDKLogger: {},
  LogLevel: {},
}));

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

  it('shows the per-cell series and retirement line of a battery with readings', async () => {
    const el = await open('/batteries/bat-1');
    const text = (el.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('Battery #1');
    expect(text).toContain('Retire above');
    expect(text).toContain('Cell 1: 4.1 mΩ at 0 cycles, 4.6 mΩ at 12 cycles');
    expect(el.querySelectorAll('li')).toHaveLength(4);
  });

  it('says so for a battery with no reading', async () => {
    const el = await open('/batteries/bat-2');
    expect(el.textContent).toContain('No resistance reading yet');
    expect(el.querySelectorAll('li')).toHaveLength(0);
  });

  it('says so for an unknown battery', async () => {
    const el = await open('/batteries/nope');
    expect(el.textContent).toContain('Battery not found');
  });
});
