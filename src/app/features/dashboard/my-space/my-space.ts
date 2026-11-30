import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ApplicationsService } from '../../../core/services/applications.service';
import { ChatLauncherService } from '../../../core/services/chat-launcher.service';
import { EventsService } from '../../../core/services/events.service';
import { LanguageProgressService } from '../../../core/services/language-progress.service';
import { OpportunitiesService } from '../../../core/services/opportunities.service';
import { ProfileService } from '../../../core/services/profile.service';
import { Icon } from '../../../shared/components/icon/icon';
import { EmptyState } from '../../../shared/components/states/states';
import { Opportunity, OPPORTUNITY_TYPE_LABELS } from '../../../shared/models';
import { DeadlinePipe } from '../../../shared/pipes/deadline.pipe';
import { daysUntil } from '../../../shared/utils/opportunity-filters';
import { ActionCard } from '../ui/action-card';

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

/** The member home: greeting, next deadline, quick starts, saved items, tools and learning. */
@Component({
  selector: 'app-my-space',
  imports: [RouterLink, Icon, EmptyState, DeadlinePipe, ActionCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './my-space.html',
})
export class MySpace implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);
  private readonly applications = inject(ApplicationsService);
  private readonly chat = inject(ChatLauncherService);
  protected readonly opportunities = inject(OpportunitiesService);
  protected readonly languages = inject(LanguageProgressService);
  protected readonly events = inject(EventsService);

  protected readonly typeLabels = OPPORTUNITY_TYPE_LABELS;

  protected readonly firstName = computed(() => {
    const meta = this.auth.user()?.user_metadata as { full_name?: string } | undefined;
    const name = this.profiles.profile()?.fullName || meta?.full_name || '';
    return name.trim().split(/\s+/)[0] || 'there';
  });

  protected readonly saved = computed(() => {
    const ids = this.applications.savedIds();
    return this.opportunities.all().filter((o) => ids.has(o.id));
  });

  /** Soonest upcoming deadline among saved items, else across the catalogue. */
  protected readonly nextDeadline = computed(() => {
    const upcoming = (list: readonly Opportunity[]) =>
      list
        .filter((o) => (daysUntil(o.deadline) ?? -1) >= 0)
        .sort((a, b) => a.deadline!.localeCompare(b.deadline!))[0];
    const fromSaved = upcoming(this.saved());
    if (fromSaved) return { opportunity: fromSaved, fromSaved: true };
    const any = upcoming(this.opportunities.all());
    return any ? { opportunity: any, fromSaved: false } : null;
  });

  protected readonly bestLanguage = computed(
    () => [...this.languages.progress()].sort((a, b) => b.xp - a.xp)[0] ?? null,
  );

  ngOnInit() {
    void this.opportunities.load();
    this.languages.loadMyProgress().catch((err) => console.warn('[MySpace] progress', err));
  }

  protected day(date: string): { day: string; month: string } {
    const [d, m] = dayFormat.format(new Date(`${date}T00:00:00`)).split(' ');
    return { day: d, month: m };
  }

  protected eventDay(iso: string) {
    return this.day(iso.slice(0, 10));
  }

  protected eventTime(iso: string) {
    return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  protected openAssistant() {
    this.chat.open();
  }
}
