import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';
import { ProfileService } from '../../../core/services/profile.service';
import { Icon } from '../../../shared/components/icon/icon';
import { ErrorState } from '../../../shared/components/states/states';

type Field = 'fullName' | 'headline' | 'country' | 'bio';

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, Icon, ErrorState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-page.html',
})
export class ProfilePage implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly form = inject(NonNullableFormBuilder).group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    headline: ['', Validators.maxLength(120)],
    country: ['', Validators.maxLength(60)],
    bio: ['', Validators.maxLength(2000)],
  });

  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly saving = signal(false);
  protected readonly uploading = signal(false);
  protected readonly cvFiles = signal<string[]>([]);
  private readonly bio = toSignal(this.form.controls.bio.valueChanges, { initialValue: '' });
  protected readonly bioLength = computed(() => this.bio().length);

  ngOnInit() {
    void this.load();
  }

  protected async load() {
    this.state.set('loading');
    try {
      const profile = await this.profiles.loadMyProfile();
      this.form.reset({
        fullName: profile?.fullName ?? '',
        headline: profile?.headline ?? '',
        country: profile?.country ?? '',
        bio: profile?.bio ?? '',
      });
      this.cvFiles.set(await this.profiles.listMyCvs());
      this.state.set('ready');
    } catch (err) {
      console.error('[ProfilePage]', err);
      this.state.set('error');
    }
  }

  protected showError(name: Field): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected async save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const v = this.form.getRawValue();
      await this.profiles.updateMyProfile({
        fullName: v.fullName.trim(),
        headline: v.headline.trim() || null,
        country: v.country.trim() || null,
        bio: v.bio.trim() || null,
      });
      this.form.markAsPristine();
      this.snackBar.open('Profile saved', undefined, { duration: 2500 });
    } catch (err) {
      console.error(err);
      this.snackBar.open('Couldn’t save your profile. Please try again.', 'Dismiss', {
        duration: 5000,
      });
    } finally {
      this.saving.set(false);
    }
  }

  protected async uploadCv(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.uploading.set(true);
    try {
      await this.profiles.uploadCv(file);
      this.cvFiles.set(await this.profiles.listMyCvs());
      this.snackBar.open('CV uploaded', undefined, { duration: 2500 });
    } catch (err) {
      this.snackBar.open(err instanceof Error ? err.message : 'Upload failed.', 'Dismiss', {
        duration: 5000,
      });
    } finally {
      this.uploading.set(false);
    }
  }

  protected async openCv(name: string) {
    try {
      const url = await this.profiles.getCvDownloadUrl(`${this.auth.user()!.id}/${name}`);
      window.open(url, '_blank', 'noopener');
    } catch {
      this.snackBar.open('Couldn’t open this file.', 'Dismiss', { duration: 4000 });
    }
  }
}
