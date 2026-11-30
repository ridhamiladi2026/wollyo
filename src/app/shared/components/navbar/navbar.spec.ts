import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navbar } from './navbar';
import { provideSupabaseStub } from '../../../testing/supabase-stub';

describe('Navbar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([]), provideSupabaseStub()],
    }).compileComponents();
  });

  it('lists the primary sections and guest actions', async () => {
    const fixture = TestBed.createComponent(Navbar);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    for (const label of [
      'Opportunities',
      'Languages',
      'Career resources',
      'Sign in',
      'Get started',
    ]) {
      expect(text).toContain(label);
    }
  });

  it('toggles the mobile menu with the right ARIA state', async () => {
    const fixture = TestBed.createComponent(Navbar);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('button[aria-controls="mobile-menu"]')!;

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('#mobile-menu')).toBeNull();

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('#mobile-menu')).toBeTruthy();
  });
});
