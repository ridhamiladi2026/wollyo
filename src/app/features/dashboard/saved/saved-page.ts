import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { ApplicationsService } from '../../../core/services/applications.service';
import { OpportunitiesService } from '../../../core/services/opportunities.service';
import { OpportunityCard } from '../../../shared/components/opportunity-card/opportunity-card';
import { CardSkeleton, EmptyState } from '../../../shared/components/states/states';
import { ApplicationStatus } from '../../../shared/models';
import { DeadlinePipe } from '../../../shared/pipes/deadline.pipe';

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: 'Saved',
  in_progress: 'Preparing',
  submitted: 'Submitted',
  interview: 'Interview',
  accepted: 'Accepted',
  rejected: 'Not selected',
  withdrawn: 'Withdrawn',
};

@Component({
  selector: 'app-saved-page',
  imports: [RouterLink, OpportunityCard, CardSkeleton, EmptyState, DeadlinePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Saved & applications</h1>
        <p class="mt-1 text-mist-400">
          Keep track of everything you’re considering or applying to.
        </p>
      </div>
      @if (applications.localOnly) {
        <p class="text-xs text-mist-500">
          Saved on this device · status tracking unlocks with your account data
        </p>
      }
    </header>

    <div class="mt-8">
      @if (opportunities.loading()) {
        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          @for (i of [1, 2, 3]; track i) {
            <app-card-skeleton />
          }
        </div>
      } @else if (!saved().length) {
        <app-empty-state
          icon="bookmark"
          heading="Nothing saved yet"
          message="Save opportunities with the bookmark button and they’ll appear here with their deadlines."
        >
          <a routerLink="/opportunities" class="btn-primary">Discover opportunities</a>
        </app-empty-state>
      } @else if (applications.localOnly) {
        <ul class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          @for (o of saved(); track o.id) {
            <li><app-opportunity-card [opportunity]="o" /></li>
          }
        </ul>
      } @else {
        <!-- Tracker (database-backed) -->
        <ul class="space-y-3">
          @for (row of tracked(); track row.application.id) {
            @let o = row.opportunity;
            @let d = o.deadline | deadline;
            <li class="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <a [routerLink]="['/opportunities', o.slug]" class="min-w-0 flex-1 group">
                <span class="block truncate font-semibold text-white group-hover:underline">{{
                  o.title
                }}</span>
                <span class="mt-0.5 block truncate text-sm text-mist-400">
                  {{ o.organization }} ·
                  <span [class.text-ember-400]="d.tone === 'soon'">{{ d.label }}</span>
                </span>
              </a>
              <label class="flex items-center gap-2 text-sm text-mist-400">
                <span class="sr-only">Status for {{ o.title }}</span>
                <select
                  class="field-input w-44 py-2"
                  [value]="row.application.status"
                  [disabled]="busyId() === row.application.id"
                  (change)="setStatus(row.application.id, $any($event.target).value)"
                >
                  @for (s of statuses; track s[0]) {
                    <option [value]="s[0]">{{ s[1] }}</option>
                  }
                </select>
              </label>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class SavedPage implements OnInit {
  protected readonly applications = inject(ApplicationsService);
  protected readonly opportunities = inject(OpportunitiesService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly statuses = Object.entries(STATUS_LABELS) as [ApplicationStatus, string][];
  protected readonly busyId = signal<string | null>(null);

  protected readonly saved = computed(() => {
    const ids = this.applications.savedIds();
    return this.opportunities.all().filter((o) => ids.has(o.id));
  });

  protected readonly tracked = computed(() => {
    const byId = new Map(this.opportunities.all().map((o) => [o.id, o]));
    return this.applications.applications().flatMap((application) => {
      const opportunity = byId.get(application.opportunityId);
      return opportunity ? [{ application, opportunity }] : [];
    });
  });

  ngOnInit() {
    void this.opportunities.load();
  }

  protected async setStatus(id: string, status: ApplicationStatus) {
    this.busyId.set(id);
    try {
      await this.applications.updateStatus(id, status);
      this.snackBar.open(`Marked as ${STATUS_LABELS[status].toLowerCase()}`, undefined, {
        duration: 2500,
      });
    } catch (err) {
      console.error(err);
      this.snackBar.open('Couldn’t update the status. Please try again.', 'Dismiss', {
        duration: 5000,
      });
    } finally {
      this.busyId.set(null);
    }
  }
}
