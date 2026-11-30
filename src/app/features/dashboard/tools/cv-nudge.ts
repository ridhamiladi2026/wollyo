import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CvService } from '../../../core/services/cv.service';
import { Icon } from '../../../shared/components/icon/icon';

/** Shown by tools that read the CV when it's still empty. */
@Component({
  selector: 'app-cv-nudge',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!cv.hasContent()) {
      <div
        class="flex flex-wrap items-center gap-3 rounded-2xl border border-ember-400/30 bg-ember-400/10 p-4 text-sm text-ember-400"
        role="note"
      >
        <app-icon name="file-text" [size]="18" />
        <span class="flex-1"
          >This tool works best with your CV. Fill it in once and every tool uses it.</span
        >
        <a routerLink="/dashboard/tools/cv-builder" class="btn-secondary btn-sm">Open CV builder</a>
      </div>
    }
  `,
})
export class CvNudge {
  protected readonly cv = inject(CvService);
}
