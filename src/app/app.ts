import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { ChatWidget } from './shared/components/chat/chat-widget';
import { Footer } from './shared/components/footer/footer';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer, ChatWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-aurora-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-accent"
    >
      Skip to content
    </a>

    @if (navigating()) {
      <div
        class="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden"
        role="progressbar"
        aria-label="Loading page"
      >
        <div
          class="h-full w-1/3 animate-[loading_1.1s_ease-in-out_infinite] bg-gradient-to-r from-aurora-400 to-iris-400"
        ></div>
      </div>
    }

    @if (!inAppArea()) {
      <app-navbar />
    }
    <main id="main" tabindex="-1" class="outline-none">
      <router-outlet />
    </main>
    @if (!inAppArea()) {
      <app-footer />
    }
    <app-chat-widget />
  `,
  styles: `
    @keyframes loading {
      from {
        transform: translateX(-100%);
      }
      to {
        transform: translateX(300%);
      }
    }
  `,
})
export class App {
  private readonly router = inject(Router);

  /** The signed-in area (/dashboard) has its own sidebar layout instead of the marketing chrome. */
  protected readonly inAppArea = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => /^\/dashboard(\/|\?|#|$)/.test(e.urlAfterRedirects)),
    ),
    { initialValue: false },
  );

  /** True while a lazy route chunk or resolver is loading. */
  protected readonly navigating = toSignal(
    this.router.events.pipe(
      filter(
        (e) =>
          e instanceof NavigationStart ||
          e instanceof NavigationEnd ||
          e instanceof NavigationCancel ||
          e instanceof NavigationError,
      ),
      map((e) => e instanceof NavigationStart),
    ),
    { initialValue: false },
  );
}
