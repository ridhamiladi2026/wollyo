import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { CourseLevel, ExerciseMedia, ImageMedia } from '../../../shared/models';
import { AudioPlayer } from './audio-player';
import { VideoEmbed } from './video-embed';

/** A picture: a large illustration (emoji) or an image file, always with alt text. */
@Component({
  selector: 'app-picture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let i = image();
    <figure class="m-0">
      @if (i.src) {
        <img [src]="i.src" [alt]="i.alt" class="w-full rounded-xl object-cover" [class]="size() === 'sm' ? 'aspect-square' : 'max-h-72'" loading="lazy" />
      } @else {
        <span role="img" [attr.aria-label]="i.alt"
          class="grid place-items-center rounded-xl bg-white/[0.04] leading-none"
          [class]="size() === 'sm' ? 'aspect-square text-5xl' : 'h-44 text-7xl'">{{ i.emoji }}</span>
      }
      @if (i.credit) { <figcaption class="mt-1 text-[11px] text-mist-500">{{ i.credit }}</figcaption> }
    </figure>
  `,
})
export class Picture {
  readonly image = input.required<ImageMedia>();
  readonly size = input<'sm' | 'lg'>('lg');
}

/** Media attached to a question: picture, recording (browser voice) and/or video. */
@Component({
  selector: 'app-media-view',
  imports: [Picture, AudioPlayer, VideoEmbed],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block space-y-3' },
  template: `
    @let m = media();
    @if (m.image) { <app-picture class="max-w-sm" [image]="m.image" /> }
    @if (m.audio?.length) { <app-audio-player [lines]="m.audio!" [language]="language()" [level]="level()" /> }
    @if (m.video) { <app-video-embed [video]="m.video" [language]="language()" /> }
  `,
})
export class MediaView {
  readonly media = input.required<ExerciseMedia>();
  readonly language = input.required<string>();
  readonly level = input<CourseLevel>('A1');
}
