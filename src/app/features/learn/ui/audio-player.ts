import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { SpeechService } from '../../../core/services/speech.service';
import { Icon } from '../../../shared/components/icon/icon';
import type { CourseLevel, DialogueLine } from '../../../shared/models';

const BASE_RATE: Record<CourseLevel, number> = { A1: 0.8, A2: 0.85, B1: 0.92, B2: 1, C1: 1 };
const SPEEDS = [0.75, 1, 1.25] as const;

/**
 * Plays a script line by line with the browser's text-to-speech voice. Each speaker gets a
 * slightly different pitch so dialogues are easier to follow. This is synthetic speech, not a
 * recording, and the player says so. When the browser has no voice for the language, the
 * learner is told and offered the transcript instead.
 */
@Component({
  selector: 'app-audio-player',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      @if (hasVoice() === false) {
        <p class="text-sm text-ember-400">
          Your browser has no {{ languageName() }} voice, so this audio can’t be played. Use the transcript
          instead, or try Chrome or Edge, which include voices for most languages.
        </p>
      } @else {
        <div class="flex flex-wrap items-center gap-2">
          @if (state() === 'playing') {
            <button type="button" class="btn-primary btn-sm" (click)="pause()">
              <app-icon name="pause" [size]="14" /> Pause
            </button>
          } @else if (state() === 'paused') {
            <button type="button" class="btn-primary btn-sm" (click)="resume()">Resume</button>
          } @else {
            <button type="button" class="btn-primary btn-sm" [disabled]="hasVoice() === null" (click)="play()">
              <app-icon name="play" [size]="14" /> {{ plays() ? 'Play again' : 'Play' }}
            </button>
          }
          @if (state() !== 'idle') {
            <button type="button" class="btn-secondary btn-sm" (click)="restart()">
              <app-icon name="repeat" [size]="14" /> Replay
            </button>
          }
          <div class="ml-auto flex items-center gap-1" role="group" aria-label="Playback speed">
            @for (s of speeds; track s) {
              <button type="button" class="chip" [class.border-aurora-400]="speed() === s"
                [attr.aria-pressed]="speed() === s" (click)="speed.set(s)">{{ s }}×</button>
            }
          </div>
        </div>
        @if (state() === 'playing' && lines()[current()]) {
          <p class="mt-3 text-xs text-mist-500">
            Line {{ current() + 1 }} of {{ lines().length }}
            @if (lines()[current()].speaker) {
              · {{ lines()[current()].speaker }}
            }
          </p>
        }
        <p class="mt-2 text-xs text-mist-500">Played with your browser’s synthetic voice (not a human recording).</p>
      }
    </div>
  `,
})
export class AudioPlayer implements OnInit, OnDestroy {
  private readonly speech = inject(SpeechService);

  readonly lines = input.required<DialogueLine[]>();
  readonly language = input.required<string>();
  readonly languageName = input('this language');
  readonly level = input<CourseLevel>('A1');

  protected readonly speeds = SPEEDS;
  protected readonly speed = signal<number>(1);
  protected readonly hasVoice = signal<boolean | null>(null);
  protected readonly state = signal<'idle' | 'playing' | 'paused'>('idle');
  protected readonly current = signal(0);
  protected readonly plays = signal(0);
  private run = 0;

  private readonly pitches = computed(() => {
    const speakers = [...new Set(this.lines().map((l) => l.speaker))];
    return new Map(speakers.map((s, i) => [s, [1, 0.8, 1.2, 0.9][i % 4]]));
  });

  async ngOnInit() {
    this.hasVoice.set(await this.speech.hasVoice(this.language()));
  }

  ngOnDestroy() {
    this.run++;
    this.speech.stop();
  }

  protected async play(from = 0) {
    const run = ++this.run;
    this.speech.stop();
    this.state.set('playing');
    this.plays.update((n) => n + 1);
    const rate = BASE_RATE[this.level()] * this.speed();
    for (let i = from; i < this.lines().length; i++) {
      if (run !== this.run) return;
      this.current.set(i);
      const line = this.lines()[i];
      try {
        await this.speech.speakLine(line.text, this.language(), rate, this.pitches().get(line.speaker) ?? 1);
      } catch {
        this.hasVoice.set(false);
        break;
      }
    }
    if (run === this.run) this.state.set('idle');
  }

  protected pause() {
    this.speech.pause();
    this.state.set('paused');
  }

  protected resume() {
    this.speech.resume();
    this.state.set('playing');
  }

  protected restart() {
    void this.play(0);
  }
}
