import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ApplicationsService } from '../../../core/services/applications.service';
import { Icon } from '../icon/icon';

/** Bookmark toggle for an opportunity. Prompts for sign-in when an account is required. */
@Component({
  selector: 'app-save-button',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      [class]="
        variant() === 'icon'
          ? 'grid size-10 place-items-center rounded-full border transition ' +
            (saved()
              ? 'border-aurora-400/50 bg-aurora-400/15 text-aurora-300'
              : 'border-white/10 bg-ink-900/60 text-mist-300 hover:border-white/25 hover:text-white')
          : saved()
            ? 'btn-secondary border-aurora-400/50 text-aurora-300'
            : 'btn-secondary'
      "
      [attr.aria-pressed]="saved()"
      [attr.aria-label]="
        variant() === 'icon'
          ? saved()
            ? 'Remove ' + title() + ' from saved'
            : 'Save ' + title()
          : null
      "
      [disabled]="busy()"
      (click)="toggle($event)"
    >
      <app-icon name="bookmark" [size]="18" [filled]="saved()" />
      @if (variant() === 'full') {
        <span>{{ saved() ? 'Saved' : 'Save' }}</span>
      }
    </button>
  `,
})
export class SaveButton {
  private readonly applications = inject(ApplicationsService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly opportunityId = input.required<string>();
  readonly title = input('opportunity');
  readonly variant = input<'icon' | 'full'>('icon');

  protected readonly busy = signal(false);
  protected readonly saved = computed(() => this.applications.savedIds().has(this.opportunityId()));

  protected async toggle(event: Event) {
    // Cards are links; keep the click from navigating.
    event.preventDefault();
    event.stopPropagation();

    if (this.applications.needsSignIn()) {
      const ref = this.snackBar.open('Sign in to save opportunities', 'Sign in', {
        duration: 5000,
      });
      ref
        .onAction()
        .subscribe(() =>
          this.router.navigate(['/auth/sign-in'], { queryParams: { returnUrl: this.router.url } }),
        );
      return;
    }

    this.busy.set(true);
    try {
      const nowSaved = await this.applications.toggleSaved(this.opportunityId());
      const where = this.applications.localOnly ? ' on this device' : '';
      this.snackBar.open(nowSaved ? `Saved${where}` : 'Removed from saved', undefined, {
        duration: 2500,
      });
    } catch (err) {
      this.snackBar.open(
        err instanceof Error ? err.message : 'Could not update saved items',
        'Dismiss',
        {
          duration: 5000,
        },
      );
    } finally {
      this.busy.set(false);
    }
  }
}
