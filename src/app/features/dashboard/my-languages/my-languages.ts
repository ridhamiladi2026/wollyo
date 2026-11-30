import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageProgressService } from '../../../core/services/language-progress.service';
import { PlacementResultsService } from '../../../core/services/placement-results.service';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import { CEFR_LEVELS, Language } from '../../../shared/models';
import { Flag } from '../../../shared/components/flag/flag';

@Component({
  selector: 'app-my-languages',
  imports: [RouterLink, Icon, EmptyState, Flag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">My languages</h1>
        <p class="mt-1 text-mist-400">Your CEFR progress, streaks and XP.</p>
      </div>
      <a routerLink="/languages" fragment="placement" class="btn-secondary">
        <app-icon name="target" [size]="16" /> Test my level
      </a>
    </header>

    <div class="mt-8">
      @if (rows().length) {
        <ul class="grid gap-4 md:grid-cols-2">
          @for (row of rows(); track row.code) {
            <li class="surface p-6">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <app-flag [language]="row.code" [width]="32" />
                  <div>
                    <p class="font-display text-xl font-semibold text-white" [attr.lang]="row.code">
                      {{ row.nativeName }}
                    </p>
                    <p class="text-sm text-mist-500">{{ row.name }}</p>
                  </div>
                </div>
                <span class="chip"
                  ><app-icon name="flame" [size]="12" /> {{ row.streakDays }}-day streak</span
                >
              </div>
              <div
                class="mt-5 flex gap-1"
                role="img"
                [attr.aria-label]="'Current level ' + row.level"
              >
                @for (lvl of levels; track lvl; let i = $index) {
                  <span
                    class="h-1.5 flex-1 rounded-full"
                    [class]="i <= row.levelIndex ? 'bg-aurora-400' : 'bg-white/10'"
                  ></span>
                }
              </div>
              <p class="mt-3 flex justify-between text-sm text-mist-400">
                <span
                  >Level <strong class="text-white">{{ row.level }}</strong></span
                >
                <span>{{ row.xp }} XP · {{ row.lessons }} lessons</span>
              </p>
            </li>
          }
        </ul>
      } @else if (loaded()) {
        <app-empty-state
          icon="languages"
          heading="No language started yet"
          message="Pick a language and take the level test: your progress will show up here."
        >
          <a routerLink="/languages" class="btn-primary">Choose a language</a>
        </app-empty-state>
      }

      @if (tests().length) {
        <h2 class="mt-10 font-sans text-base font-semibold">Level test results</h2>
        <ul class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          @for (t of tests(); track t.code) {
            <li class="surface flex items-center gap-4 p-5">
              <span
                class="grid size-14 shrink-0 place-items-center rounded-full border-[3px] border-double border-aurora-400/60 font-display text-lg font-semibold text-white"
              >
                {{ t.level ?? 'Pre-A1' }}
              </span>
              <div class="min-w-0 flex-1">
                <p class="flex items-center gap-2 font-semibold text-white">
                  <app-flag [language]="t.code" [width]="20" /> {{ t.name }}
                  @if (t.mode) {
                    <span class="text-xs font-normal text-mist-500"
                      >· {{ t.mode === 'full' ? 'Full test' : 'Quick check' }}</span
                    >
                  }
                </p>
                <p class="text-xs text-mist-500">
                  @if (t.score !== undefined) {
                    {{ t.score }}/100 ·
                  }
                  {{ t.correct }}/{{ t.total }} correct · {{ t.date }}
                  @if (t.approaching) {
                    · close to {{ t.approaching }}
                  }
                </p>
                <a
                  routerLink="/languages"
                  [queryParams]="{ test: t.code }"
                  fragment="placement"
                  class="mt-1 inline-block text-xs font-semibold text-aurora-300 hover:underline"
                  >Retake test</a
                >
              </div>
            </li>
          }
        </ul>
      }

      @if (catalogue().length) {
        <h2 class="mt-10 font-sans text-base font-semibold">Test your level</h2>
        <ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          @for (l of catalogue(); track l.code) {
            <li>
              <a
                routerLink="/languages"
                [queryParams]="{ test: l.code }"
                fragment="placement"
                class="surface-interactive block p-4 text-center"
              >
                <app-flag [language]="l.code" [width]="32" class="mx-auto mb-2" />
                <span class="block font-display font-semibold text-white" [attr.lang]="l.code">{{
                  l.nativeName
                }}</span>
                <span class="mt-0.5 block text-xs text-mist-500">{{ l.name }}</span>
              </a>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class MyLanguages implements OnInit {
  private readonly service = inject(LanguageProgressService);
  protected readonly levels = CEFR_LEVELS;
  protected readonly catalogue = signal<Language[]>([]);
  protected readonly loaded = signal(false);
  private readonly placements = inject(PlacementResultsService);

  /** Latest level-test result per language, newest first. */
  protected readonly tests = computed(() => {
    const names = new Map(this.catalogue().map((l) => [l.code, l.name]));
    const fmt = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return Object.entries(this.placements.results())
      .sort(([, a], [, b]) => b.takenAt.localeCompare(a.takenAt))
      .map(([code, r]) => ({
        code,
        name: names.get(code) ?? code,
        ...r,
        date: fmt.format(new Date(r.takenAt)),
      }));
  });

  protected readonly rows = computed(() => {
    const byCode = new Map(this.catalogue().map((l) => [l.code, l]));
    return this.service.progress().map((p) => ({
      code: p.languageCode,
      name: byCode.get(p.languageCode)?.name ?? p.languageCode,
      nativeName: byCode.get(p.languageCode)?.nativeName ?? p.languageCode,
      level: p.currentLevel,
      levelIndex: CEFR_LEVELS.indexOf(p.currentLevel),
      xp: p.xp,
      lessons: p.lessonsCompleted,
      streakDays: p.streakDays,
    }));
  });

  async ngOnInit() {
    try {
      const [languages] = await Promise.all([
        this.service.listLanguages(),
        this.service.loadMyProgress().catch((err) => console.warn('[MyLanguages] progress', err)),
      ]);
      this.catalogue.set(languages);
    } finally {
      this.loaded.set(true);
    }
  }
}
