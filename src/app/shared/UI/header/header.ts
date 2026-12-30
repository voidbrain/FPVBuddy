import { Component, inject } from '@angular/core';
import { BxCard, BxLanguageSwitch, DEFAULT_LANGUAGE_OPTIONS } from '@voidbrain/bricks/components';
import { LocaleService } from '../../../services/locale.service';

/** The app header: a 🧱 Bricks card (F-008-T04) with the 🧱 Bricks language switch (F-108-T03). */
@Component({
  selector: 'app-header',
  imports: [BxCard, BxLanguageSwitch],
  templateUrl: './header.html',
})
export class Header {
  protected readonly i18n = inject(LocaleService);
  protected readonly languages = DEFAULT_LANGUAGE_OPTIONS;
  // Material Symbols' leaderboard by code point, drawn as the route bar draws its icons.
  protected readonly icon = '\uf20c';
}
