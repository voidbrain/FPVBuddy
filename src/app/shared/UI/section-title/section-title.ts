import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';

/** Shared section heading: small uppercase headline text in the chosen level and tone. */
@Component({
  selector: 'app-section-title',
  imports: [NgTemplateOutlet],
  host: { class: 'block', '[attr.id]': 'null' },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (level() === 3) {
      <h3
        [attr.id]="id() || null"
        class="font-headline text-[10px] font-bold uppercase tracking-[0.2em] mb-4 px-2"
        [class]="tone()"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </h3>
    } @else {
      <h2
        [attr.id]="id() || null"
        class="font-headline text-[10px] font-bold uppercase tracking-[0.2em] mb-4 px-2"
        [class]="tone()"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </h2>
    }
  `,
})
export class SectionTitle {
  readonly tone = input('text-on-surface-variant');
  readonly id = input<string>();
  readonly level = input<2 | 3>(2);
}
