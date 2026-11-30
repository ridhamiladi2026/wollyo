import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageProgressService } from '../../../core/services/language-progress.service';
import { Icon, IconName } from '../../../shared/components/icon/icon';
import { SectionHeading } from '../../../shared/components/section-heading/section-heading';
import { ErrorState, SampleDataNotice } from '../../../shared/components/states/states';
import { CEFR_LEVELS, CefrLevel, Language } from '../../../shared/models';
import { LevelTest } from '../level-test/level-test';
import { Flag } from '../../../shared/components/flag/flag';

const CEFR_DESCRIPTIONS: Record<CefrLevel, string> = {
  A1: 'Introduce yourself and handle simple, everyday phrases.',
  A2: 'Talk about routines, family and travel situations.',
  B1: 'Follow lectures on familiar topics and write simple letters.',
  B2: 'The usual bar for scholarships and international roles.',
  C1: 'Study or work fluently in academic and professional settings.',
  C2: 'Near-native precision, nuance and style.',
};

@Component({
  selector: 'app-languages-landing',
  imports: [Flag, RouterLink, Icon, SectionHeading, ErrorState, SampleDataNotice, LevelTest],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './languages-landing.html',
})
export class LanguagesLanding {
  protected readonly service = inject(LanguageProgressService);

  protected readonly languages = signal<Language[]>([]);
  protected readonly state = signal<'loading' | 'loaded' | 'error'>('loading');
  /** `?test=fr` pre-selects a language in the level test (bound by withComponentInputBinding). */
  readonly test = input<string | undefined>(undefined);
  protected readonly levels = CEFR_LEVELS.map((level) => ({
    level,
    text: CEFR_DESCRIPTIONS[level],
  }));

  protected readonly features: { icon: IconName; title: string; text: string }[] = [
    {
      icon: 'clock',
      title: '10-minute lessons',
      text: 'Bite-sized daily lessons that fit around study and work.',
    },
    {
      icon: 'target',
      title: 'Goal-based paths',
      text: 'Pick an opportunity and we plan the level you need by its deadline.',
    },
    {
      icon: 'mic',
      title: 'Speaking practice',
      text: 'Rehearse interviews and presentations in your target language.',
    },
    {
      icon: 'chart',
      title: 'Progress you can prove',
      text: 'XP, streaks and CEFR milestones in your dashboard.',
    },
  ];

  constructor() {
    void this.load();
  }

  protected async load() {
    this.state.set('loading');
    try {
      this.languages.set(await this.service.listLanguages());
      this.state.set('loaded');
    } catch (err) {
      console.error('[LanguagesLanding]', err);
      this.state.set('error');
    }
  }
}
