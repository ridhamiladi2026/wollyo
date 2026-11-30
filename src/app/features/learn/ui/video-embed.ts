import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Icon } from '../../../shared/components/icon/icon';
import type { VideoMedia } from '../../../shared/models';

/**
 * A lesson video. YouTube videos load only when the learner clicks (privacy-enhanced
 * youtube-nocookie.com embed), so nothing is sent to YouTube before that. Files from Supabase
 * Storage play in a native player. The transcript can be shown on demand.
 */
@Component({
  selector: 'app-video-embed',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let v = video();
    <div class="overflow-hidden rounded-2xl border border-white/10 bg-black">
      @if (v.provider === 'file') {
        <video class="aspect-video w-full" controls preload="metadata" [src]="v.id" [attr.aria-label]="v.title"></video>
      } @else if (loaded()) {
        <iframe class="aspect-video w-full" [src]="embedUrl()" [title]="v.title" loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      } @else {
        <button type="button" class="grid aspect-video w-full place-items-center bg-ink-900 text-center" (click)="loaded.set(true)">
          <span>
            <span class="mx-auto grid size-14 place-items-center rounded-full bg-aurora-400 text-on-accent"><app-icon name="play" [size]="24" /></span>
            <span class="mt-3 block font-semibold text-white">{{ v.title }}</span>
            <span class="mt-1 block text-xs text-mist-400">Plays from YouTube (privacy-enhanced mode). Loading it shares your IP address with YouTube.</span>
          </span>
        </button>
      }
    </div>
    <div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-mist-500">
      @if (v.credit) { <span>{{ v.credit }}</span> }
      @if (v.transcript?.length) {
        <button type="button" class="font-semibold text-aurora-300 hover:underline" (click)="showTranscript.set(!showTranscript())">
          {{ showTranscript() ? 'Hide' : 'Show' }} transcript
        </button>
      }
    </div>
    @if (showTranscript()) {
      <div class="mt-2 space-y-1 rounded-xl bg-white/[0.03] p-4 text-sm text-mist-100" [attr.lang]="language()">
        @for (l of v.transcript; track $index) {
          <p>@if (l.speaker) { <strong class="text-mist-300">{{ l.speaker }}: </strong> }{{ l.text }}</p>
        }
      </div>
    }
  `,
})
export class VideoEmbed {
  private readonly sanitizer = inject(DomSanitizer);
  readonly video = input.required<VideoMedia>();
  readonly language = input<string>('');

  protected readonly loaded = signal(false);
  protected readonly showTranscript = signal(false);

  /** Only well-formed YouTube ids reach the iframe URL. */
  protected readonly embedUrl = computed(() => {
    const v = this.video();
    if (!/^[\w-]{11}$/.test(v.id)) return null;
    const params = new URLSearchParams({ rel: '0', modestbranding: '1' });
    if (v.start) params.set('start', String(v.start));
    if (v.end) params.set('end', String(v.end));
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${v.id}?${params}`,
    );
  });
}
