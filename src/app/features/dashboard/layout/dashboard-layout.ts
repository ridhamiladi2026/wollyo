import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { ChatLauncherService } from '../../../core/services/chat-launcher.service';
import { ProfileService } from '../../../core/services/profile.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Icon } from '../../../shared/components/icon/icon';
import { Logo } from '../../../shared/components/logo/logo';
import { DASHBOARD_NAV, DashboardNavItem } from '../dashboard-nav';

const COLLAPSE_KEY = 'wollyo.sidebar.collapsed';

/** App layout for the signed-in area: sidebar + top bar + routed page. */
@Component({
  selector: 'app-dashboard-layout',
  imports: [NgTemplateOutlet, RouterOutlet, RouterLink, RouterLinkActive, Icon, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeMenus()' },
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  private readonly profiles = inject(ProfileService);
  private readonly chat = inject(ChatLauncherService);
  private readonly router = inject(Router);

  protected readonly nav = DASHBOARD_NAV;
  /** Desktop: icon-only rail. */
  protected readonly collapsed = signal(readCollapsed());
  /** Mobile: off-canvas drawer. */
  protected readonly drawerOpen = signal(false);
  protected readonly accountOpen = signal(false);

  /** Title of the deepest active child route, shown in the top bar. */
  protected readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let r = this.router.routerState.snapshot.root;
        while (r.firstChild) r = r.firstChild;
        return (r.data['heading'] as string | undefined) ?? 'My Space';
      }),
    ),
    { initialValue: 'My Space' },
  );

  protected readonly displayName = computed(() => {
    const meta = this.auth.user()?.user_metadata as { full_name?: string } | undefined;
    return (
      this.profiles.profile()?.fullName || meta?.full_name || this.auth.user()?.email || 'Member'
    );
  });
  protected readonly initials = computed(() =>
    this.displayName()
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join(''),
  );

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeMenus());
    this.profiles
      .loadMyProfile()
      .catch((err) => console.warn('[Dashboard] profile not loaded', err));
  }

  protected isExternal(item: DashboardNavItem): boolean {
    return !!item.path && !item.path.startsWith('/dashboard');
  }

  protected run(item: DashboardNavItem) {
    if (item.action === 'open-assistant') {
      this.drawerOpen.set(false);
      this.chat.open();
    }
  }

  protected toggleCollapsed() {
    this.collapsed.update((c) => !c);
    try {
      localStorage.setItem(COLLAPSE_KEY, String(this.collapsed()));
    } catch {
      // Not persisted (private mode); the layout still works.
    }
  }

  protected closeMenus() {
    this.drawerOpen.set(false);
    this.accountOpen.set(false);
  }

  protected async signOut() {
    await this.auth.signOut();
    await this.router.navigateByUrl('/');
  }
}

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === 'true';
  } catch {
    return false;
  }
}
