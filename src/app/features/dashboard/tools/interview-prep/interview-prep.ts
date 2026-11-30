import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  untracked,
} from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CvService } from '../../../../core/services/cv.service';
import { OpportunitiesService } from '../../../../core/services/opportunities.service';
import { Flag } from '../../../../shared/components/flag/flag';
import { Icon } from '../../../../shared/components/icon/icon';
import {
  FUNDING_LABELS,
  Opportunity,
  OPPORTUNITY_TYPE_LABELS,
  WORK_MODE_LABELS,
} from '../../../../shared/models';
import { describeDeadline } from '../../../../shared/pipes/deadline.pipe';
import { interviewQuestions, matchCv, questionsToAsk } from '../../../../shared/utils/career';
import { CvNudge } from '../cv-nudge';
import { OpportunityPicker } from '../opportunity-picker';
import { printSheet } from '../print';

const CHECKLIST = [
  'Re-read the opportunity and my application',
  'Prepare 3 STAR stories (below)',
  'Research the organisation’s mission and recent news',
  'Practise answers aloud, in the interview language',
  'Prepare 2–3 questions to ask',
  'Test camera, microphone and internet (online interviews)',
  'Have my CV, ID and documents ready',
];

const story = () =>
  new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    situation: new FormControl('', { nonNullable: true }),
    task: new FormControl('', { nonNullable: true }),
    action: new FormControl('', { nonNullable: true }),
    result: new FormControl('', { nonNullable: true }),
  });

/** Personalised interview sheet for one opportunity, with notes saved on this device. */
@Component({
  selector: 'app-interview-prep',
  imports: [ReactiveFormsModule, RouterLink, Icon, Flag, OpportunityPicker, CvNudge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './interview-prep.html',
})
export class InterviewPrep {
  private readonly cvs = inject(CvService);
  private readonly opportunities = inject(OpportunitiesService);

  readonly o = input<string | undefined>(undefined);
  protected readonly slug = linkedSignal<string | null>(() => this.o() ?? null);
  protected readonly checklist = CHECKLIST;

  protected readonly opportunity = computed(
    () => this.opportunities.all().find((x) => x.slug === this.slug()) ?? null,
  );
  protected readonly facts = computed(() => {
    const o = this.opportunity();
    if (!o) return [];
    return [
      { icon: 'briefcase' as const, label: 'Type', value: OPPORTUNITY_TYPE_LABELS[o.type] },
      {
        icon: 'map-pin' as const,
        label: 'Location',
        value: [o.city, o.country].filter(Boolean).join(', '),
      },
      { icon: 'globe' as const, label: 'Work mode', value: WORK_MODE_LABELS[o.workMode] },
      { icon: 'coin' as const, label: 'Funding', value: FUNDING_LABELS[o.funding] },
      { icon: 'clock' as const, label: 'Deadline', value: describeDeadline(o.deadline).label },
    ];
  });
  protected readonly questions = computed(() => {
    const o = this.opportunity();
    return o ? interviewQuestions(o) : [];
  });
  protected readonly toAsk = computed(() => {
    const o = this.opportunity();
    return o ? questionsToAsk(o) : [];
  });
  /** CV skills that match the opportunity, then the gaps worth preparing for. */
  protected readonly skills = computed(() => {
    const o = this.opportunity();
    if (!o) return { strong: [] as string[], prepare: [] as string[] };
    const r = matchCv(this.cvs.cv(), this.cvs.plainText(), o);
    return {
      strong: r.keywords.filter((k) => k.matched).map((k) => k.keyword),
      prepare: r.keywords.filter((k) => !k.matched && k.weight > 1).map((k) => k.keyword),
    };
  });

  /** Notes per question, STAR stories and checklist, saved per opportunity. */
  protected readonly notes = new FormGroup({
    answers: new FormArray<FormControl<string>>([]),
    stories: new FormArray([story(), story(), story()]),
    checks: new FormArray(CHECKLIST.map(() => new FormControl(false, { nonNullable: true }))),
  });

  constructor() {
    // Load saved notes whenever the opportunity changes.
    effect(() => {
      const o = this.opportunity();
      const questions = this.questions();
      untracked(() => this.loadNotes(o, questions.length));
    });
    this.notes.valueChanges.subscribe(() => {
      const o = this.opportunity();
      if (!o) return;
      try {
        localStorage.setItem(
          `wollyo.interview.${o.slug}`,
          JSON.stringify(this.notes.getRawValue()),
        );
      } catch {
        // Not persisted (storage unavailable).
      }
    });
  }

  protected print() {
    printSheet();
  }

  private loadNotes(o: Opportunity | null, questionCount: number) {
    const answers = this.notes.controls.answers;
    answers.clear({ emitEvent: false });
    for (let i = 0; i < questionCount; i++)
      answers.push(new FormControl('', { nonNullable: true }), { emitEvent: false });
    const blank = this.notes.getRawValue();
    let saved: Partial<typeof blank> = {};
    try {
      saved = o ? JSON.parse(localStorage.getItem(`wollyo.interview.${o.slug}`) ?? '{}') : {};
    } catch {
      saved = {};
    }
    this.notes.reset(
      {
        answers: blank.answers.map((_, i) => saved.answers?.[i] ?? ''),
        stories: blank.stories.map((s, i) => ({ ...s, ...saved.stories?.[i] })),
        checks: blank.checks.map((_, i) => saved.checks?.[i] ?? false),
      },
      { emitEvent: false },
    );
  }
}
