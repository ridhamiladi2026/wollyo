import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** Formats page titles as "Page · WOLLYO". */
@Injectable({ providedIn: 'root' })
export class WollyoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const page = this.buildTitle(snapshot);
    this.title.setTitle(page ? `${page} · WOLLYO` : 'WOLLYO — Opportunities & languages');
  }
}
