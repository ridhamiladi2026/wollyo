import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { ChatLauncherService } from '../../../core/services/chat-launcher.service';
import { Icon } from '../icon/icon';
import { ChatPanel } from './chat-panel';

/** Floating assistant button + window, available on every page. */
@Component({
  selector: 'app-chat-widget',
  imports: [Icon, ChatPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[min(620px,calc(100dvh-11rem))] sm:w-[400px]"
      >
        @defer (on immediate) {
          <app-chat-panel (closed)="close()" />
        } @loading (minimum 200ms) {
          <div class="grid h-full place-items-center rounded-3xl border border-white/10 bg-ink-900">
            <span class="skeleton h-4 w-32"></span>
          </div>
        }
      </div>
    }

    <button
      #launcher
      type="button"
      class="fixed right-5 bottom-5 z-50 size-14 place-items-center rounded-full bg-aurora-400 text-on-accent shadow-[0_12px_32px_-8px_rgb(47_211_166/0.7)] transition hover:scale-105 hover:brightness-105 active:scale-95"
      [class]="open() ? 'hidden sm:grid' : 'grid'"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="open() ? 'Close assistant' : 'Open assistant'"
      (click)="toggle()"
    >
      <app-icon [name]="open() ? 'x' : 'message'" [size]="24" />
    </button>
  `,
})
export class ChatWidget {
  protected readonly open = inject(ChatLauncherService).isOpen;
  private readonly launcher = viewChild.required<ElementRef<HTMLButtonElement>>('launcher');
  private readonly injector = inject(Injector);

  protected toggle() {
    if (this.open()) this.close();
    else this.open.set(true);
  }

  protected close() {
    this.open.set(false);
    // Return focus to the launcher once it is visible again (it is hidden on mobile while open).
    afterNextRender(() => this.launcher().nativeElement.focus(), { injector: this.injector });
  }
}
