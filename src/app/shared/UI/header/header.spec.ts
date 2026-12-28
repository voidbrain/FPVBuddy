import { TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header (F-008-T04)', () => {
  it('is a Bricks card named as a region, holding the page title', async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const card = el.querySelector('header bx-card');
    expect(card).toBeTruthy();
    expect(card?.querySelector('section[role="region"]')?.getAttribute('aria-label')).toBe(
      'FPVBuddy',
    );
    expect(card?.querySelector('h1')?.textContent).toContain('Telemetry');
  });

  it('uses no literal colours', () => {
    const fixture = TestBed.createComponent(Header);
    const html = (fixture.nativeElement as HTMLElement).innerHTML;
    expect(html).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it('has the language switch and no stray button outside it (F-030-T02)', async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('bx-language-switch')).toBeTruthy();
    const buttons = Array.from(el.querySelectorAll('button'));
    const stray = buttons.filter((button) => !button.closest('bx-language-switch'));
    expect(stray).toHaveLength(0);
  });
});
