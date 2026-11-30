import type { Language } from '../models/language.model';

/** SAMPLE DATA — the language catalogue shown before Supabase is connected. */
export const SAMPLE_LANGUAGES: Language[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    pitch: 'Required by most international scholarships and remote roles.',
    levelsAvailable: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    pitch: 'Opens doors across Europe, Canada and 29 countries in Africa.',
    levelsAvailable: ['A1', 'A2', 'B1', 'B2', 'C1'],
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    pitch: 'Tuition-free universities and strong demand in engineering.',
    levelsAvailable: ['A1', 'A2', 'B1', 'B2'],
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    pitch: 'Spoken in 20+ countries — great for volunteering and exchanges.',
    levelsAvailable: ['A1', 'A2', 'B1', 'B2', 'C1'],
  },
  {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    pitch: 'Summer schools, design and culture programmes.',
    levelsAvailable: ['A1', 'A2', 'B1'],
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    pitch: 'Valuable for translation, NGOs and roles across the MENA region.',
    levelsAvailable: ['A1', 'A2', 'B1', 'B2'],
  },
];
