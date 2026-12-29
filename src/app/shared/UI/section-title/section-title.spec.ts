import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SectionTitle } from './section-title';

@Component({
  imports: [SectionTitle],
  template: `<app-section-title>Default heading</app-section-title>`,
})
class DefaultHost {}

@Component({
  imports: [SectionTitle],
  template: `
    <app-section-title [tone]="tone()" [id]="id()" [level]="level()">
      Custom heading
    </app-section-title>
  `,
})
class BoundHost {
  readonly tone = signal('text-secondary');
  readonly id = signal<string | undefined>(undefined);
  readonly level = signal<2 | 3>(2);
}

@Component({
  imports: [SectionTitle],
  template: `<app-section-title id="static-id">Static id heading</app-section-title>`,
})
class StaticIdHost {}

const BASE_CLASSES = [
  'font-headline',
  'text-[10px]',
  'font-bold',
  'uppercase',
  'tracking-[0.2em]',
  'mb-4',
  'px-2',
];

describe('section title', () => {
  it('renders an h2 with the default tone, projected text, and no id', () => {
    const fixture = TestBed.createComponent(DefaultHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const h2 = el.querySelector('h2');
    expect(h2).toBeTruthy();
    expect(el.querySelector('h3')).toBeNull();
    expect(h2?.textContent?.trim()).toBe('Default heading');
    for (const name of BASE_CLASSES) {
      expect(h2?.classList.contains(name)).toBe(true);
    }
    expect(h2?.classList.contains('text-on-surface-variant')).toBe(true);
    expect(h2?.hasAttribute('id')).toBe(false);
  });

  it('applies a custom tone class in place of the default', () => {
    const fixture = TestBed.createComponent(BoundHost);
    fixture.detectChanges();
    const h2 = (fixture.nativeElement as HTMLElement).querySelector('h2');
    for (const name of BASE_CLASSES) {
      expect(h2?.classList.contains(name)).toBe(true);
    }
    expect(h2?.classList.contains('text-secondary')).toBe(true);
    expect(h2?.classList.contains('text-on-surface-variant')).toBe(false);
  });

  it('places an optional id on the heading without duplicating it on the host', () => {
    const bound = TestBed.createComponent(BoundHost);
    bound.componentInstance.id.set('section-crashes');
    bound.detectChanges();
    const boundEl = bound.nativeElement as HTMLElement;
    expect(boundEl.querySelectorAll('#section-crashes')).toHaveLength(1);
    expect(boundEl.querySelector('h2')?.getAttribute('id')).toBe('section-crashes');

    const staticFixture = TestBed.createComponent(StaticIdHost);
    staticFixture.detectChanges();
    const staticEl = staticFixture.nativeElement as HTMLElement;
    expect(staticEl.querySelectorAll('#static-id')).toHaveLength(1);
    expect(staticEl.querySelector('h2')?.getAttribute('id')).toBe('static-id');
    expect(staticEl.querySelector('app-section-title')?.hasAttribute('id')).toBe(false);
  });

  it('renders an h3 when level is 3', () => {
    const fixture = TestBed.createComponent(BoundHost);
    fixture.componentInstance.level.set(3);
    fixture.componentInstance.id.set('log-heading');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const h3 = el.querySelector('h3');
    expect(h3).toBeTruthy();
    expect(el.querySelector('h2')).toBeNull();
    expect(h3?.textContent?.trim()).toBe('Custom heading');
    expect(h3?.getAttribute('id')).toBe('log-heading');
    for (const name of BASE_CLASSES) {
      expect(h3?.classList.contains(name)).toBe(true);
    }
    expect(h3?.classList.contains('text-secondary')).toBe(true);
  });
});
