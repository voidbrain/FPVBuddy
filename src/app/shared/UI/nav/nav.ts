import { Component, inject } from '@angular/core';
import { LocaleService } from '../../../services/locale.service';

@Component({
  selector: 'app-nav',
  imports: [],
  templateUrl: './nav.html',
})
export class Nav {
  protected readonly i18n = inject(LocaleService);
}
