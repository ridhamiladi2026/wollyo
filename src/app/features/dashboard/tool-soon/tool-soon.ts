import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChatLauncherService } from '../../../core/services/chat-launcher.service';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import { UPCOMING_TOOLS } from '../dashboard-nav';

/** Placeholder for tools that are planned but not built yet. */
@Component({
  selector: 'app-tool-soon',
  imports: [RouterLink, Icon, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (info(); as t) {
      <div class="surface relative overflow-hidden px-6 py-12 text-center sm:px-12">
        <div class="grid-lines absolute inset-0 opacity-70" aria-hidden="true"></div>
        <div class="relative">
          <span
            class="mx-auto grid size-16 place-items-center rounded-2xl bg-white/[0.04] text-white ring-1 ring-white/15 ring-inset"
          >
            <app-icon [name]="t.icon" [size]="28" />
          </span>
          <p
            class="mt-6 inline-flex rounded-full bg-white/[0.06] px-3 py-1 text-xs font-semibold text-mist-400"
          >
            Coming soon
          </p>
          <h1 class="mt-4 text-3xl font-semibold tracking-tight">{{ t.title }}</h1>
          <p class="mx-auto mt-3 max-w-lg text-mist-400">{{ t.text }}</p>
          <ul class="mx-auto mt-6 max-w-sm space-y-2 text-left">
            @for (p of t.points; track p) {
              <li class="flex gap-2.5 text-sm text-mist-300">
                <app-icon name="check" [size]="16" class="mt-0.5 text-aurora-400" /> {{ p }}
              </li>
            }
          </ul>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" class="btn-primary" (click)="chat.open()">
              <app-icon name="message" [size]="16" /> Ask the assistant meanwhile
            </button>
            <a routerLink="/career-resources" class="btn-secondary">Read the guides</a>
          </div>
        </div>
      </div>
    } @else {
      <app-empty-state icon="compass" heading="Tool not found" message="This tool doesn’t exist.">
        <a routerLink="/dashboard" class="btn-primary">Back to My Space</a>
      </app-empty-state>
    }
  `,
})
export class ToolSoon {
  protected readonly chat = inject(ChatLauncherService);
  /** Route param, bound by withComponentInputBinding. */
  readonly tool = input<string>('');
  protected readonly info = computed(() =>
    Object.hasOwn(UPCOMING_TOOLS, this.tool()) ? UPCOMING_TOOLS[this.tool()] : null,
  );
}
