import { ChangeDetectionStrategy, Component, input, OnDestroy, signal } from '@angular/core';
import { Icon } from '../../../shared/components/icon/icon';

/**
 * Records the learner speaking so they can listen back and compare with the model answer.
 * Optional preparation and speaking timers mirror speaking exams. The recording stays in this
 * page (a local object URL): it is never uploaded or scored, and it's discarded on leaving.
 */
@Component({
  selector: 'app-voice-recorder',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (!supported) {
      <p class="text-xs text-mist-500" lang="en">Recording isn’t available in this browser. Speak aloud and compare with the model answer.</p>
    } @else {
      <div class="flex flex-wrap items-center gap-2" lang="en">
        @switch (state()) {
          @case ('idle') {
            @if (prepSeconds() > 0) {
              <button type="button" class="btn-secondary btn-sm" (click)="prepare()"><app-icon name="clock" [size]="14" /> Prepare ({{ prepSeconds() }} s)</button>
            }
            <button type="button" class="btn-primary btn-sm" (click)="record()"><app-icon name="mic" [size]="14" /> Record my answer</button>
          }
          @case ('preparing') {
            <span class="chip border-ember-400/50 text-ember-400" role="timer">Preparation: {{ remaining() }} s</span>
            <button type="button" class="btn-primary btn-sm" (click)="record()"><app-icon name="mic" [size]="14" /> Start speaking now</button>
          }
          @case ('recording') {
            <span class="chip border-rose-400/60 text-rose-300" role="timer"><span class="size-2 animate-pulse rounded-full bg-rose-400"></span> Recording {{ elapsed() }} s{{ speakSeconds() ? ' / ' + speakSeconds() : '' }}</span>
            <button type="button" class="btn-primary btn-sm" (click)="stop()">Stop</button>
          }
        }
        @if (url() && state() === 'idle') {
          <audio [src]="url()" controls class="h-9"></audio>
        }
      </div>
      @if (error()) { <p class="field-error" lang="en">{{ error() }}</p> }
      <p class="mt-1 text-[11px] text-mist-500" lang="en">Your recording stays on this page: it isn’t uploaded or scored.</p>
    }
  `,
})
export class VoiceRecorder implements OnDestroy {
  /** Preparation time offered before speaking (0 = none). */
  readonly prepSeconds = input(0);
  /** Speaking time limit (0 = none). */
  readonly speakSeconds = input(0);

  protected readonly supported =
    typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  protected readonly state = signal<'idle' | 'preparing' | 'recording'>('idle');
  protected readonly remaining = signal(0);
  protected readonly elapsed = signal(0);
  protected readonly url = signal<string | null>(null);
  protected readonly error = signal('');

  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  protected prepare() {
    this.state.set('preparing');
    this.remaining.set(this.prepSeconds());
    this.tick(() => {
      this.remaining.update((n) => n - 1);
      if (this.remaining() <= 0) void this.record();
    });
  }

  protected async record() {
    this.clearTimer();
    this.error.set('');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.state.set('idle');
      this.error.set('Microphone access was refused. You can still practise aloud.');
      return;
    }
    const chunks: Blob[] = [];
    this.recorder = new MediaRecorder(this.stream);
    this.recorder.ondataavailable = (e) => chunks.push(e.data);
    this.recorder.onstop = () => {
      const old = this.url();
      if (old) URL.revokeObjectURL(old);
      this.url.set(URL.createObjectURL(new Blob(chunks, { type: this.recorder?.mimeType || 'audio/webm' })));
      this.release();
    };
    this.recorder.start();
    this.state.set('recording');
    this.elapsed.set(0);
    this.tick(() => {
      this.elapsed.update((n) => n + 1);
      if (this.speakSeconds() && this.elapsed() >= this.speakSeconds()) this.stop();
    });
  }

  protected stop() {
    this.clearTimer();
    if (this.recorder?.state === 'recording') this.recorder.stop();
    this.state.set('idle');
  }

  private tick(fn: () => void) {
    this.clearTimer();
    this.timer = setInterval(fn, 1000);
  }

  private clearTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private release() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  ngOnDestroy() {
    this.stop();
    this.release();
    const u = this.url();
    if (u) URL.revokeObjectURL(u);
  }
}
