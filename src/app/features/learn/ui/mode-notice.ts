import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '../../../shared/components/icon/icon';
import { LearningService } from '../services/learning.service';

/** Says where progress is stored and what that means for level exams. */
@Component({
  selector: 'app-mode-notice',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (learning.mode() === 'device') {
      <p class="flex items-start gap-3 rounded-2xl border border-ember-400/30 bg-ember-400/[0.07] p-4 text-sm text-mist-200" role="note">
        <app-icon name="alert" [size]="18" class="mt-0.5 shrink-0 text-ember-400" />
        <span>
          <strong class="text-white">Saved on this device.</strong> Your lessons, results and learning time are
          recorded here from what you actually do, but they don’t sync to your account yet. Level exams run
          in practice mode: the writing section can’t be evaluated, so levels can’t be passed until the WOLLYO
          learning server is enabled.
        </span>
      </p>
    }
  `,
})
export class ModeNotice {
  protected readonly learning = inject(LearningService);
}
