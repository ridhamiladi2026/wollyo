import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="container-page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center"
    >
      <div class="relative grid size-40 place-items-center">
        <span
          class="absolute inset-0 rounded-full border-[6px] border-double border-white/20"
          aria-hidden="true"
        ></span>
        <span class="font-display text-5xl font-semibold text-white">404</span>
      </div>
      <h1 class="mt-10 text-3xl font-semibold">This page went exploring</h1>
      <p class="mt-3 max-w-md text-mist-400">The link may be broken, or the page may have moved.</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a routerLink="/" class="btn-primary">Back home</a>
        <a routerLink="/opportunities" class="btn-secondary">Browse opportunities</a>
      </div>
    </section>
  `,
})
export class NotFound {}
