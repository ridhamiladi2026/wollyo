import { inject, Injectable, signal } from '@angular/core';
import { Profile, ProfileUpdate } from '../../shared/models';
import { AuthService } from '../auth/auth.service';
import { ProfileRow } from '../supabase/db-rows';
import { SupabaseService } from '../supabase/supabase.client';

const PROFILE_COLUMNS = 'id, full_name, headline, country, bio, avatar_url, role';
const CV_BUCKET = 'cvs';
const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    headline: row.headline,
    country: row.country,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    role: row.role,
  };
}

/** The signed-in member's profile and private documents. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);

  private readonly _profile = signal<Profile | null>(null);
  readonly profile = this._profile.asReadonly();

  async loadMyProfile(): Promise<Profile | null> {
    const user = this.auth.user();
    const client = await this.supabase.client();
    if (!client || !user) return null;
    const { data, error } = await client
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', user.id)
      .maybeSingle<ProfileRow>();
    if (error) throw error;
    const profile = data ? mapProfile(data) : null;
    this._profile.set(profile);
    return profile;
  }

  /** Only editable columns are sent; `role` is protected by column privileges in Postgres. */
  async updateMyProfile(changes: ProfileUpdate): Promise<Profile> {
    const { client, user } = await this.requireUser();
    const { data, error } = await client
      .from('profiles')
      .update({
        full_name: changes.fullName,
        headline: changes.headline,
        country: changes.country,
        bio: changes.bio,
        avatar_url: changes.avatarUrl,
      })
      .eq('id', user.id)
      .select(PROFILE_COLUMNS)
      .single<ProfileRow>();
    if (error) throw error;
    const profile = mapProfile(data);
    this._profile.set(profile);
    return profile;
  }

  /** Uploads a CV into the private `cvs` bucket, inside the user's own folder. */
  async uploadCv(file: File): Promise<string> {
    const { client, user } = await this.requireUser();
    if (!CV_TYPES.includes(file.type)) throw new Error('Please upload a PDF or Word (.docx) file.');
    if (file.size > MAX_CV_BYTES) throw new Error('Your CV must be 5 MB or smaller.');
    const ext = file.type === 'application/pdf' ? 'pdf' : 'docx';
    const path = `${user.id}/cv-${Date.now()}.${ext}`;
    const { error } = await client.storage
      .from(CV_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return path;
  }

  /** File names in the user's own CV folder, newest first. */
  async listMyCvs(): Promise<string[]> {
    const user = this.auth.user();
    const client = await this.supabase.client();
    if (!client || !user) return [];
    const { data, error } = await client.storage
      .from(CV_BUCKET)
      .list(user.id, { limit: 20, sortBy: { column: 'created_at', order: 'desc' } });
    if (error) throw error;
    return (data ?? []).map((f) => f.name);
  }

  /** Short-lived link to one of the user's own private files. */
  async getCvDownloadUrl(path: string, expiresInSeconds = 60): Promise<string> {
    const { client } = await this.requireUser();
    const { data, error } = await client.storage
      .from(CV_BUCKET)
      .createSignedUrl(path, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
  }

  private async requireUser() {
    const user = this.auth.user();
    const client = await this.supabase.client();
    if (!client || !user) throw new Error('You need to be signed in.');
    return { client, user };
  }
}
