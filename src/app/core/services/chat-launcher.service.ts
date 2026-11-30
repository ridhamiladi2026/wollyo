import { Injectable, signal } from '@angular/core';

/**
 * Open/close state of the assistant window, kept apart from ChatService so any page can open
 * the chat without pulling the assistant code into the initial bundle.
 */
@Injectable({ providedIn: 'root' })
export class ChatLauncherService {
  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }
}
