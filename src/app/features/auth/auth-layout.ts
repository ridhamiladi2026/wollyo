import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Logo } from '../../shared/components/logo/logo';

/** Centered card layout shared by the sign-in and sign-up pages. */
@Component({
  selector: 'app-auth-layout',
  imports: [Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative isolate flex min-h-[calc(100dvh-4rem)] items-center py-16">
      <div class="grid-lines absolute inset-0 -z-10" aria-hidden="true"></div>
      <div
        class="absolute top-0 left-1/2 -z-10 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(94_233_192/0.12),transparent)] blur-2xl"
        aria-hidden="true"
      ></div>
      <div class="container-page">
        <div class="surface mx-auto w-full max-w-md p-7 sm:p-9">
          <app-logo [height]="18" class="opacity-80" />
          <h1 class="mt-8 text-2xl font-semibold tracking-tight sm:text-3xl">{{ heading() }}</h1>
          <p class="mt-2 text-sm text-mist-400">{{ subheading() }}</p>
          <ng-content />
        </div>
      </div>
    </section>
  `,
})
export class AuthLayout {
  readonly heading = input.required<string>();
  readonly subheading = input('');
}
