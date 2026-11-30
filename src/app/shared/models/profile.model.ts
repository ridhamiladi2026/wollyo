export type AppRole = 'member' | 'editor' | 'admin';

export interface Profile {
  id: string;
  fullName: string | null;
  headline: string | null;
  country: string | null;
  bio: string | null;
  avatarUrl: string | null;
  role: AppRole;
}

/** Fields a member may edit on their own profile (mirrors the column grants in SQL). */
export type ProfileUpdate = Partial<
  Pick<Profile, 'fullName' | 'headline' | 'country' | 'bio' | 'avatarUrl'>
>;
