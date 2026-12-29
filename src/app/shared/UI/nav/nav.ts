import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BxNavBar, type NavBarNavigate } from '@voidbrain/bricks/components';
import { LocaleService } from '../../../services/locale.service';

/** The bottom navigation: the 🧱 Bricks route bar (F-008-T09), fixed at the bottom of the page that holds it. */
@Component({
  selector: 'app-nav',
  imports: [BxNavBar],
  templateUrl: './nav.html',
})
export class Nav {
  protected readonly i18n = inject(LocaleService);
  private readonly router = inject(Router);

  // Bricks has no battery, drone or stock icon: these are the app's Material Symbols by code point, as text symbols.
  protected readonly items = computed(() => [
    { href: '/batteries', icon: '\ue1a4', label: this.i18n.t('nav.batteries') },
    { href: '/drones', icon: '\uf25a', label: this.i18n.t('nav.drones') },
    { href: '/warehouse', icon: '\ue1a1', label: this.i18n.t('nav.warehouse') },
    { href: '/preflight', icon: '\ue6b1', label: this.i18n.t('nav.preflight') },
  ]);
  /** Each page draws its own bar, so the route it opened on is the current one; a battery's detail is in Batteries. */
  protected readonly current = this.router.url.match(/^\/[^/?#]*/)?.[0] ?? null;

  /** A plain click stays in the app; one with a modifier (a new tab) is the browser's. */
  protected open({ item, event }: NavBarNavigate): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void this.router.navigateByUrl(item.href);
  }
}
