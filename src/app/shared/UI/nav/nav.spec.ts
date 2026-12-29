import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../../app.routes';

async function open(url: string): Promise<RouterTestingHarness> {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  return RouterTestingHarness.create(url);
}

const links = (harness: RouterTestingHarness) =>
  Array.from(harness.routeNativeElement!.querySelectorAll<HTMLAnchorElement>('bx-nav-bar nav a'));
const current = (harness: RouterTestingHarness) =>
  links(harness)
    .filter((a) => a.getAttribute('aria-current') === 'page')
    .map((a) => a.getAttribute('href'));

describe('bottom navigation on the Bricks route bar (F-008-T09)', () => {
  it('links the four pages and names itself', async () => {
    const harness = await open('/drones');
    expect(links(harness).map((a) => a.getAttribute('href'))).toEqual([
      '/batteries',
      '/drones',
      '/warehouse',
      '/preflight',
    ]);
    const nav = harness.routeNativeElement!.querySelector('bx-nav-bar nav');
    expect(nav?.getAttribute('aria-label')).toBe('Main');
  });

  it.each([
    ['/batteries', '/batteries'],
    ['/batteries/bat-1', '/batteries'],
    ['/drones', '/drones'],
    ['/warehouse', '/warehouse'],
    ['/preflight', '/preflight'],
  ])('on %s marks %s as the current page', async (url, href) => {
    expect(current(await open(url))).toEqual([href]);
  });

  it('a plain click opens the page in the app; a click with a modifier stays the browser’s', async () => {
    const harness = await open('/batteries');
    const router = TestBed.inject(Router);
    const click = (init: MouseEventInit) => {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
      // Stops the test browser from following the link; the bar's own handler has run by then.
      let handled = false;
      const stop = (e: Event) => {
        handled = e.defaultPrevented;
        e.preventDefault();
      };
      document.addEventListener('click', stop, { once: true });
      document.body.append(harness.fixture.nativeElement as HTMLElement);
      links(harness)[2]!.dispatchEvent(event);
      return handled;
    };
    expect(click({ metaKey: true })).toBe(false);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/batteries');
    expect(click({})).toBe(true);
    await harness.fixture.whenStable();
    expect(router.url).toBe('/warehouse');
  });
});
