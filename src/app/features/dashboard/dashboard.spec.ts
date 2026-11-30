import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSupabaseStub } from '../../testing/supabase-stub';
import { DashboardLayout } from './layout/dashboard-layout';
import { MySpace } from './my-space/my-space';
import { ToolSoon } from './tool-soon/tool-soon';

describe('Member area', () => {
  beforeEach(() => {
    localStorage.setItem('wollyo.sample.saved', JSON.stringify(['sample-01']));
    localStorage.removeItem('wollyo.sidebar.collapsed');
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideSupabaseStub()],
    });
  });

  afterEach(() => localStorage.clear());

  it('My Space greets the member and shows saved items, deadline and tools', async () => {
    const fixture = TestBed.createComponent(MySpace);
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Hello, there');
    expect(text).toContain('Global Masters Scholarship 2027'); // the saved item
    expect(text).toContain('Your next deadline');
    for (const tool of [
      'WOLLYO assistant',
      'CV builder',
      'Interview prep',
      'Language level test',
    ]) {
      expect(text).toContain(tool);
    }
  });

  it('the layout renders the grouped sidebar and toggles the collapsed rail', async () => {
    const fixture = TestBed.createComponent(DashboardLayout);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    for (const heading of ['Main', 'Learn', 'Tools']) expect(el.textContent).toContain(heading);
    const toggle = el.querySelector<HTMLButtonElement>('button[aria-label="Collapse sidebar"]')!;
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem('wollyo.sidebar.collapsed')).toBe('true');
  });

  it('shows a fallback for unknown tools', async () => {
    const fixture = TestBed.createComponent(ToolSoon);
    fixture.componentRef.setInput('tool', 'constructor');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Tool not found');
  });
});
