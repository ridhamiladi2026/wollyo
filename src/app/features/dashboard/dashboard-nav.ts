import { IconName } from '../../shared/components/icon/icon';

export interface DashboardNavItem {
  label: string;
  icon: IconName;
  /** Router path. Paths outside /dashboard leave the app area (shown with an arrow). */
  path?: string;
  /** Special action instead of navigation. */
  action?: 'open-assistant';
  badge?: 'New' | 'Soon';
  /** Match the path exactly for the active state (used by the home item). */
  exact?: boolean;
}

export interface DashboardNavGroup {
  heading: string;
  items: DashboardNavItem[];
}

/** The member area's sidebar. */
export const DASHBOARD_NAV: DashboardNavGroup[] = [
  {
    heading: 'Main',
    items: [
      { label: 'My Space', icon: 'grid', path: '/dashboard', exact: true },
      { label: 'Saved & applications', icon: 'bookmark', path: '/dashboard/saved' },
      { label: 'Profile', icon: 'user', path: '/dashboard/profile' },
      { label: 'Explore opportunities', icon: 'compass', path: '/opportunities' },
      { label: 'Events', icon: 'calendar', path: '/events' },
    ],
  },
  {
    heading: 'Tools',
    items: [
      { label: 'CV builder', icon: 'file-text', path: '/dashboard/tools/cv-builder', badge: 'New' },
      { label: 'Job match', icon: 'target', path: '/dashboard/tools/job-match', badge: 'New' },
      { label: 'Motivation letter', icon: 'sparkles', path: '/dashboard/tools/motivation-letter' },
      { label: 'Interview prep', icon: 'mic', path: '/dashboard/tools/interview-prep' },
      { label: 'WOLLYO assistant', icon: 'message', action: 'open-assistant' },
    ],
  },
  {
    heading: 'Learn',
    items: [
      { label: 'My courses', icon: 'book', path: '/dashboard/learn', exact: true },
      { label: 'Skills practice', icon: 'target', path: '/dashboard/learn/skills', badge: 'New' },
      { label: 'Writing practice', icon: 'message', path: '/dashboard/learn/write', badge: 'New' },
      { label: 'My languages', icon: 'languages', path: '/dashboard/languages' },
      { label: 'Level tests', icon: 'target', path: '/languages' },
      { label: 'Career resources', icon: 'award', path: '/career-resources' },
    ],
  },
];

/** Descriptions for tools that aren't built yet (shown on their coming-soon page). */
export const UPCOMING_TOOLS: Record<
  string,
  { title: string; icon: IconName; text: string; points: string[] }
> = {};
