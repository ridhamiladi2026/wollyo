import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { Icon } from '../../../shared/components/icon/icon';
import { AuthLayout } from '../auth-layout';
import { safeReturnUrl } from '../return-url';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink, Icon, AuthLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-layout
      heading="Welcome back"
      subheading="Sign in to see your saved opportunities and progress."
    >
      @if (!auth.isConfigured) {
        <p
          class="mt-6 rounded-xl border border-ember-400/30 bg-ember-400/10 p-3 text-sm text-ember-400"
          role="note"
        >
          Accounts aren’t connected yet. Add your Supabase URL and publishable key to
          <code class="text-xs">src/environments</code> to enable sign-in.
        </p>
      }

      <form [formGroup]="form" (ngSubmit)="submit()" class="mt-8 space-y-5" novalidate>
        <div>
          <label for="email" class="field-label">Email</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            autocomplete="email"
            class="field-input"
            [attr.aria-invalid]="showError('email')"
            aria-describedby="email-error"
          />
          @if (showError('email')) {
            <p id="email-error" class="field-error">Enter a valid email address.</p>
          }
        </div>

        <div>
          <label for="password" class="field-label">Password</label>
          <input
            id="password"
            type="password"
            formControlName="password"
            autocomplete="current-password"
            class="field-input"
            [attr.aria-invalid]="showError('password')"
            aria-describedby="password-error"
          />
          @if (showError('password')) {
            <p id="password-error" class="field-error">Enter your password.</p>
          }
        </div>

        @if (error()) {
          <p
            class="rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-400"
            role="alert"
          >
            {{ error() }}
          </p>
        }

        <button
          type="submit"
          class="btn-primary btn-lg w-full"
          [disabled]="pending() || !auth.isConfigured"
        >
          @if (pending()) {
            Signing in…
          } @else {
            Sign in <app-icon name="arrow-right" [size]="18" />
          }
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-mist-400">
        New to WOLLYO?
        <a
          routerLink="/auth/sign-up"
          [queryParams]="returnUrl() ? { returnUrl: returnUrl() } : {}"
          class="font-semibold text-aurora-300 hover:text-aurora-400"
        >
          Create an account
        </a>
      </p>
    </app-auth-layout>
  `,
})
export class SignIn {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Bound from the `?returnUrl=` query parameter. */
  readonly returnUrl = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly pending = signal(false);
  protected readonly error = signal<string | null>(null);
  private readonly submitted = signal(false);

  protected showError(name: 'email' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected async submit() {
    this.submitted.set(true);
    this.error.set(null);
    if (this.form.invalid) return;

    this.pending.set(true);
    const { email, password } = this.form.getRawValue();
    const result = await this.auth.signIn(email.trim(), password);
    this.pending.set(false);

    if (!result.ok) {
      this.error.set(result.message ?? 'Sign-in failed.');
      return;
    }
    await this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
  }
}
