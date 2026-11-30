import { IconName } from '../icon/icon';
import { OpportunityType } from '../../models';

/**
 * Category icons follow the WOLLYO logo: monochrome line-work on a neutral tile.
 * `white` is the theme's line colour (ink in light mode, white in dark mode).
 */
const LOGO_STYLE = 'text-white bg-white/[0.04] ring-white/15';

/** Visual identity for each opportunity type (icon + tile classes). */
export const OPPORTUNITY_TYPE_META: Record<
  OpportunityType,
  { icon: IconName; accent: string; blurb: string }
> = {
  scholarship: {
    icon: 'graduation',
    accent: LOGO_STYLE,
    blurb: 'Funded study at universities worldwide',
  },
  internship: {
    icon: 'briefcase',
    accent: LOGO_STYLE,
    blurb: 'Hands-on experience with stipends',
  },
  job: {
    icon: 'laptop',
    accent: LOGO_STYLE,
    blurb: 'Entry-level and remote-friendly roles',
  },
  fellowship: {
    icon: 'star',
    accent: LOGO_STYLE,
    blurb: 'Leadership and impact programmes',
  },
  exchange: {
    icon: 'repeat',
    accent: LOGO_STYLE,
    blurb: 'Cultural and academic exchanges',
  },
  volunteering: {
    icon: 'heart',
    accent: LOGO_STYLE,
    blurb: 'Give time, gain experience',
  },
  training: {
    icon: 'book',
    accent: LOGO_STYLE,
    blurb: 'Bootcamps, summer schools and courses',
  },
};
