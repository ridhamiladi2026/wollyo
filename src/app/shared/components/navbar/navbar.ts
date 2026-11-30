import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Icon } from '../icon/icon';
import { Logo } from '../logo/logo';

export interface NavLink {
  label: string;
  path: string;
}

export const PRIMARY_NAV: NavLink[] = [
  { label: 'Opportunities', path: '/opportunities' },
  { label: 'Languages', path: '/languages' },
  { label: 'Events', path: '/events' },
  { label: 'Career resources', path: '/career-resources' },
];

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, Icon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  protected readonly links = PRIMARY_NAV;
  protected readonly menuOpen = signal(false);

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.close());
  }

  protected toggle() {
    this.menuOpen.update((open) => !open);
  }

  protected close() {
    this.menuOpen.set(false);
  }

  protected async signOut() {
    await this.auth.signOut();
    await this.router.navigateByUrl('/');
  }
}
