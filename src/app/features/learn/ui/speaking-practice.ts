import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnDestroy,
  signal,
} from '@angular/core';
import { SpeechService } from '../../../core/services/speech.service';
import { Icon } from '../../../shared/components/icon/icon';
import { VoiceRecorder } from './voice-recorder';
import type { SpeakingExercise } from '../../../shared/models';

const RECOGNITION_LANG: Record<string, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
};

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
}

/**
 * Speaking practice. Pronunciation is NOT scored: WOLLYO has no pronunciation-assessment
 * provider. When the browser offers speech recognition, the learner can see what the browser
 * understood (a useful, honest signal) after accepting a privacy notice; otherwise they speak
 * aloud and compare with the model answer.
 */
@Component({
  selector: 'app-speaking-practice',
  imports: [Icon, VoiceRecorder],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let e = exercise();
    <ul class="list-disc space-y-1 pl-5 text-sm text-mist-400" lang="en">
      @for (t of e.tips; track t) {
        <li>{{ t }}</li>
      }
    </ul>

    <app-voice-recorder class="mt-4" [prepSeconds]="prepSeconds()" [speakSeconds]="speakSeconds()" />

    <div class="mt-4 flex flex-wrap gap-2" lang="en">
      <button type="button" class="btn-secondary btn-sm" (click)="listenModel()">
        <app-icon name="volume" [size]="14" /> Hear the model answer
      </button>
      @if (supported) {
        @if (!consent()) {
          <button type="button" class="btn-secondary btn-sm" (click)="consent.set(true)">
            Check what the browser understands
          </button>
        } @else if (listening()) {
          <button type="button" class="btn-primary btn-sm" (click)="stop()">Stop</button>
        } @else {
          <button type="button" class="btn-primary btn-sm" (click)="start()">
            <app-icon name="mic" [size]="14" /> Speak now
          </button>
        }
      }
      <button type="button" class="btn-ghost btn-sm" (click)="showModel.set(!showModel())">
        {{ showModel() ? 'Hide' : 'Show' }} the model answer
      </button>
    </div>

    @if (consent() && supported) {
      <p class="mt-3 text-xs text-mist-500" lang="en">
        Privacy: your browser’s speech recognition may send the audio to its provider (for example Google
        in Chrome) to turn it into text. WOLLYO does not upload or store your voice. This is not a
        pronunciation score.
      </p>
    }
    @if (!supported) {
      <p class="mt-3 text-xs text-mist-500" lang="en">
        Speech recognition isn’t available in this browser. Say your answer aloud, then compare it with
        the model answer.
      </p>
    }
    @if (transcript()) {
      <p class="mt-3 rounded-xl bg-white/[0.04] px-3 py-2 text-sm text-mist-100">
        <span class="text-xs text-mist-500" lang="en">The browser understood: </span>{{ transcript() }}
      </p>
    }
    @if (error()) {
      <p class="field-error" lang="en">{{ error() }}</p>
    }
    @if (showModel()) {
      <p class="mt-3 rounded-xl border border-aurora-400/30 bg-aurora-400/[0.06] px-3 py-2 text-sm text-mist-100">
        {{ e.model }}
      </p>
    }
  `,
})
export class SpeakingPractice implements OnDestroy {
  private readonly speech = inject(SpeechService);

  readonly exercise = input.required<SpeakingExercise>();
  readonly language = input.required<string>();
  readonly prepSeconds = input(0);
  readonly speakSeconds = input(0);

  private readonly Ctor: (new () => RecognitionLike) | null =
    typeof window === 'undefined'
      ? null
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ((window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null);
  protected readonly supported = this.Ctor !== null;
  protected readonly consent = signal(false);
  protected readonly listening = signal(false);
  protected readonly transcript = signal('');
  protected readonly error = signal('');
  protected readonly showModel = signal(false);
  private recognition: RecognitionLike | null = null;

  protected async listenModel() {
    try {
      await this.speech.speakLine(this.exercise().model, this.language(), 0.9);
    } catch {
      this.showModel.set(true);
      this.error.set('No voice for this language in your browser: read the model answer instead.');
    }
  }

  protected start() {
    if (!this.Ctor) return;
    this.error.set('');
    this.transcript.set('');
    const r = new this.Ctor();
    r.lang = RECOGNITION_LANG[this.language()] ?? this.language();
    r.interimResults = true;
    r.onresult = (e) =>
      this.transcript.set(
        Array.from(e.results)
          .map((res) => res[0].transcript)
          .join(' '),
      );
    r.onerror = (e) =>
      this.error.set(
        e.error === 'not-allowed'
          ? 'Microphone access was refused. You can still practise aloud and compare with the model.'
          : 'Speech recognition stopped. Try again.',
      );
    r.onend = () => this.listening.set(false);
    this.recognition = r;
    r.start();
    this.listening.set(true);
  }

  protected stop() {
    this.recognition?.stop();
  }

  ngOnDestroy() {
    this.recognition?.stop();
  }
}
