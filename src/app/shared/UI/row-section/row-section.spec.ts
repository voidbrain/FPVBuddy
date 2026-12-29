import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RowSection } from './row-section';

@Component({
  imports: [RowSection],
  template: `<app-row-section heading="Drones" tone="text-primary"><p>One</p></app-row-section>`,
})
class Host {}

describe('row section', () => {
  it('has its title in the chosen tone over the rows given to it', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const section = (fixture.nativeElement as HTMLElement).querySelector('section')!;
    expect(section.querySelector('h2')?.textContent?.trim()).toBe('Drones');
    expect(section.querySelector('h2')?.classList).toContain('text-primary');
    expect(section.querySelector('.space-y-3 > p')?.textContent).toBe('One');
  });
});
