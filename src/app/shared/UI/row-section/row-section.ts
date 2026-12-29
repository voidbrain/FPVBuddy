import { Component, input } from '@angular/core';
import { SectionTitle } from '../section-title/section-title';

/** Shared section of a list page: its title over the rows inside. */
@Component({
  selector: 'app-row-section',
  imports: [SectionTitle],
  template: `
    <section>
      <app-section-title [tone]="tone()">{{ heading() }}</app-section-title>
      <div class="space-y-3">
        <ng-content />
      </div>
    </section>
  `,
})
export class RowSection {
  readonly heading = input.required<string>();
  readonly tone = input('text-on-surface-variant');
}
