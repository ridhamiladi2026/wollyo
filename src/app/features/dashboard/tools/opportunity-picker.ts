import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { ApplicationsService } from '../../../core/services/applications.service';
import { OpportunitiesService } from '../../../core/services/opportunities.service';

/** Chooses the opportunity a career tool works on. Saved opportunities are listed first. */
@Component({
  selector: 'app-opportunity-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="field-label" [for]="id()">{{ label() }}</label>
    <select
      class="field-input"
      [id]="id()"
      [value]="slug() ?? ''"
      (change)="slug.set($any($event.target).value || null)"
    >
      <option value="">Choose an opportunity…</option>
      @if (saved().length) {
        <optgroup label="Saved">
          @for (o of saved(); track o.id) {
            <option [value]="o.slug" [selected]="o.slug === slug()">
              {{ o.title }} · {{ o.organization }}
            </option>
          }
        </optgroup>
      }
      <optgroup label="All opportunities">
        @for (o of others(); track o.id) {
          <option [value]="o.slug" [selected]="o.slug === slug()">
            {{ o.title }} · {{ o.organization }}
          </option>
        }
      </optgroup>
    </select>
  `,
})
export class OpportunityPicker {
  private readonly opportunities = inject(OpportunitiesService);
  private readonly applications = inject(ApplicationsService);

  readonly slug = model<string | null>(null);
  readonly label = input('Opportunity');
  readonly id = input('opportunity-picker');

  protected readonly saved = computed(() => {
    const ids = this.applications.savedIds();
    return this.opportunities.all().filter((o) => ids.has(o.id));
  });
  protected readonly others = computed(() => {
    const ids = this.applications.savedIds();
    return this.opportunities.all().filter((o) => !ids.has(o.id));
  });

  constructor() {
    void this.opportunities.load();
  }
}
