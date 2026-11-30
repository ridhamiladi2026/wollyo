import { DestroyRef, inject, Injectable } from '@angular/core';
import type { CourseLanguage } from '../../../shared/models';
import { LearningService } from './learning.service';

const IDLE_AFTER_MS = 2 * 60_000;
const FLUSH_EVERY_S = 60;

/**
 * Measures active learning time on a page: a second counts only while the tab is visible and
 * the learner has interacted in the last two minutes. Time is sent every minute and when the
 * page closes. Provide it per page component.
 */
@Injectable()
export class ActivityTracker {
  private readonly learning = inject(LearningService);
  private language: CourseLanguage | null = null;
  private pending = 0;
  private lastInput = Date.now();
  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly onInput = () => (this.lastInput = Date.now());
  private readonly events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  start(language: CourseLanguage) {
    if (this.language && this.language !== language) this.flush();
    this.language = language;
    this.lastInput = Date.now();
    if (this.timer) return;
    for (const e of this.events) window.addEventListener(e, this.onInput, { passive: true });
    window.addEventListener('pagehide', this.flushNow);
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private tick() {
    if (document.visibilityState !== 'visible' || Date.now() - this.lastInput > IDLE_AFTER_MS) return;
    this.pending++;
    if (this.pending >= FLUSH_EVERY_S) this.flush();
  }

  private readonly flushNow = () => this.flush();

  private flush() {
    if (!this.language || this.pending < 1) return;
    const seconds = this.pending;
    this.pending = 0;
    void this.learning.logTime(this.language, seconds).catch(() => undefined);
  }

  stop() {
    this.flush();
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const e of this.events) window.removeEventListener(e, this.onInput);
    window.removeEventListener('pagehide', this.flushNow);
  }
}
