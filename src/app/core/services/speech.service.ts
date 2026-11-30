import { Injectable } from '@angular/core';
import { CefrLevel } from '../../shared/models';

/** BCP-47 tags preferred for each test language. */
const VOICE_LANGS: Record<string, string[]> = {
  en: ['en-GB', 'en-US', 'en'],
  fr: ['fr-FR', 'fr'],
  de: ['de-DE', 'de'],
  es: ['es-ES', 'es-MX', 'es'],
  it: ['it-IT', 'it'],
  ar: ['ar-SA', 'ar-EG', 'ar'],
};

/** Slower speech for beginner levels, natural pace from B2. */
const RATE: Record<CefrLevel, number> = { A1: 0.8, A2: 0.85, B1: 0.92, B2: 1, C1: 1, C2: 1 };

/**
 * Plays listening recordings with the browser's built-in speech synthesis, so no audio files are
 * needed. Voice availability depends on the browser and OS; callers check `hasVoice` first.
 */
@Injectable({ providedIn: 'root' })
export class SpeechService {
  private readonly synth: SpeechSynthesis | null =
    typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

  /** Resolves once the voice list is loaded (it arrives asynchronously in Chrome). */
  private voices(): Promise<SpeechSynthesisVoice[]> {
    const synth = this.synth;
    if (!synth) return Promise.resolve([]);
    const now = synth.getVoices();
    if (now.length) return Promise.resolve(now);
    return new Promise((resolve) => {
      const done = () => resolve(synth.getVoices());
      synth.addEventListener('voiceschanged', done, { once: true });
      setTimeout(done, 1500); // some browsers never fire the event
    });
  }

  private async voiceFor(code: string): Promise<SpeechSynthesisVoice | null> {
    const voices = await this.voices();
    for (const tag of VOICE_LANGS[code] ?? [code]) {
      const lower = tag.toLowerCase();
      const match =
        voices.find((v) => v.lang.toLowerCase() === lower) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(lower));
      if (match) return match;
    }
    return null;
  }

  async hasVoice(code: string): Promise<boolean> {
    return (await this.voiceFor(code)) !== null;
  }

  /** Speaks `text`; resolves when playback ends (or fails). */
  async speak(text: string, code: string, level: CefrLevel): Promise<void> {
    const synth = this.synth;
    const voice = await this.voiceFor(code);
    if (!synth || !voice) throw new Error('No voice available for this language.');
    synth.cancel();
    await new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = RATE[level];
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      synth.speak(utterance);
    });
  }

  /**
   * Speaks one line with explicit rate and pitch (used to tell dialogue speakers apart).
   * Resolves when the line ends, is cancelled, or fails.
   */
  async speakLine(text: string, code: string, rate: number, pitch = 1): Promise<void> {
    const synth = this.synth;
    const voice = await this.voiceFor(code);
    if (!synth || !voice) throw new Error('No voice available for this language.');
    await new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      synth.speak(utterance);
    });
  }

  pause(): void {
    this.synth?.pause();
  }

  resume(): void {
    this.synth?.resume();
  }

  stop(): void {
    this.synth?.cancel();
  }
}
