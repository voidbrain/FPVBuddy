import {
  Component,
  DestroyRef,
  DOCUMENT,
  InjectionToken,
  Injector,
  inject,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StoreService } from './services/store.service';

export const APP_PING_INTERVAL_MS = 60_000;

export const APP_PINGER = new InjectionToken<(url: string) => Promise<unknown>>('APP_PINGER', {
  providedIn: 'root',
  factory: () => (url: string) => globalThis.fetch(url, { method: 'POST', cache: 'no-store' }),
});

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(document:visibilitychange)': 'onVisibility()',
    '(window:online)': 'readAgain()',
    '(window:offline)': 'readAgain()',
  },
})
export class App {
  protected readonly title = signal('FPVBuddy');
  private readonly document = inject(DOCUMENT);
  private readonly pinger = inject(APP_PINGER);
  private readonly injector = inject(Injector);
  private timer: ReturnType<typeof globalThis.setInterval> | undefined;

  constructor() {
    this.syncPing();
    inject(DestroyRef).onDestroy(() => this.stopPing());
  }

  /** A phone opens the app again as it was left: what it shows may be of yesterday, so it is read anew (F-117-T12). */
  protected onVisibility(): void {
    const wasHidden = this.timer === undefined;
    this.syncPing();
    if (wasHidden && this.timer !== undefined) this.readAgain();
  }

  protected readAgain(): void {
    void this.injector.get(StoreService).refresh();
  }

  private syncPing(): void {
    if (this.document.visibilityState === 'visible') {
      if (this.timer !== undefined) return;
      this.ping();
      this.timer = globalThis.setInterval(() => this.ping(), APP_PING_INTERVAL_MS);
    } else {
      this.stopPing();
    }
  }

  private ping(): void {
    void Promise.resolve(this.pinger('/app/ping')).then(
      () => this.onPing(true),
      () => this.onPing(false),
    );
  }

  /** The connection was lost, or may be back: the pages follow within a minute. */
  private onPing(answered: boolean): void {
    if (this.timer === undefined) return;
    const status = this.injector.get(StoreService).status();
    if (status !== 'loading' && answered !== (status === 'ready')) this.readAgain();
  }

  private stopPing(): void {
    if (this.timer === undefined) return;
    globalThis.clearInterval(this.timer);
    this.timer = undefined;
  }
}
