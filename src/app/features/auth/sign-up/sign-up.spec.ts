import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { SignUp } from './sign-up';
import { provideSupabaseStub } from '../../../testing/supabase-stub';

describe('SignUp form', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [SignUp],
      providers: [provideRouter([]), provideSupabaseStub()],
    }).compileComponents();
    const fixture = TestBed.createComponent(SignUp);
    await fixture.whenStable();
    // `form` is protected; reach it for validation checks only.
    const form = (fixture.componentInstance as unknown as { form: FormGroup }).form;
    return { fixture, form };
  }

  it('is invalid until every rule is satisfied', async () => {
    const { form } = await setup();
    expect(form.valid).toBe(false);

    form.setValue({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'analytical1',
      confirmPassword: 'analytical1',
      acceptTerms: true,
    });
    expect(form.valid).toBe(true);
  });

  it('rejects weak passwords and a mismatched confirmation', async () => {
    const { form } = await setup();
    form.patchValue({ password: 'short', confirmPassword: 'short' });
    expect(form.get('password')?.hasError('minlength')).toBe(true);

    form.patchValue({ password: 'lettersonly', confirmPassword: 'lettersonly' });
    expect(form.get('password')?.hasError('pattern')).toBe(true);

    form.patchValue({ password: 'goodpass1', confirmPassword: 'goodpass2' });
    expect(form.hasError('passwordMismatch')).toBe(true);
  });

  it('explains and disables submit when accounts are not configured', async () => {
    const { fixture } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="note"]')?.textContent).toContain('Supabase');
    expect(el.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
  });
});
