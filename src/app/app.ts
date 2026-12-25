import { Component, DestroyRef, DOCUMENT, InjectionToken, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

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
    '(document:visibilitychange)': 'syncPing()',
  },
})
export class App {
  protected readonly title = signal('FPVBuddy');
  private readonly document = inject(DOCUMENT);
  private readonly pinger = inject(APP_PINGER);
  private timer: ReturnType<typeof globalThis.setInterval> | undefined;

  constructor() {
    this.syncPing();
    inject(DestroyRef).onDestroy(() => this.stopPing());
  }

  protected syncPing(): void {
    if (this.document.visibilityState === 'visible') {
      if (this.timer !== undefined) return;
      this.ping();
      this.timer = globalThis.setInterval(() => this.ping(), APP_PING_INTERVAL_MS);
    } else {
      this.stopPing();
    }
  }

  private ping(): void {
    void Promise.resolve(this.pinger('/app/ping')).catch(() => undefined);
  }

  private stopPing(): void {
    if (this.timer === undefined) return;
    globalThis.clearInterval(this.timer);
    this.timer = undefined;
  }
}
