import { expect, test } from '@playwright/test';

test.describe('landing page', () => {
  test('shows the hero and searches opportunities', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/WOLLYO/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('opportunity');

    await page.getByRole('searchbox', { name: 'Search opportunities' }).fill('scholarship');
    await page.getByRole('button', { name: 'Explore' }).click();

    await expect(page).toHaveURL(/\/opportunities\?q=scholarship/);
    await expect(page.getByRole('heading', { name: 'Discover what’s next' })).toBeVisible();
  });
});

test.describe('opportunity discovery', () => {
  test('filters by keyword and keeps the URL in sync', async ({ page }) => {
    await page.goto('/opportunities');
    const cards = page.locator('app-opportunity-card');
    await expect(cards).toHaveCount(12);

    await page.getByRole('searchbox', { name: /Search by keyword/ }).fill('remote');
    await expect(cards).toHaveCount(2);
    await expect(page).toHaveURL(/q=remote/);

    await page.reload();
    await expect(cards).toHaveCount(2);
  });

  test('applies filters from the URL and shows an empty state', async ({ page }) => {
    await page.goto('/opportunities?type=scholarship&funding=fully_funded');
    await expect(page.locator('app-opportunity-card')).toHaveCount(2);

    await page.goto('/opportunities?q=zzzz-no-match');
    await expect(page.getByText('No matches yet')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.locator('app-opportunity-card')).toHaveCount(12);
  });

  test('opens an opportunity detail page', async ({ page }) => {
    await page.goto('/opportunities');
    await page.getByRole('link', { name: 'Global Masters Scholarship 2027' }).click();

    await expect(page).toHaveURL(/\/opportunities\/northlight-global-masters-scholarship$/);
    await expect(page).toHaveTitle('Global Masters Scholarship 2027 · WOLLYO');
    await expect(page.getByRole('heading', { name: 'How to apply' })).toBeVisible();
    const apply = page.getByRole('link', { name: /Apply on official site/ });
    await expect(apply).toHaveAttribute('target', '_blank');
    await expect(apply).toHaveAttribute('rel', /noopener/);
  });

  test('shows a not-found state for unknown opportunities', async ({ page }) => {
    await page.goto('/opportunities/does-not-exist');
    await expect(page.getByText('This opportunity isn’t available')).toBeVisible();
  });

  test('saves an opportunity on this device in sample mode', async ({ page }) => {
    await page.goto('/opportunities');
    const save = page.getByRole('button', { name: 'Save Global Masters Scholarship 2027' });
    await save.click();
    await expect(
      page.getByRole('button', { name: /Remove Global Masters Scholarship 2027/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('languages & auth', () => {
  test('runs the quick adaptive check for a chosen language', async ({ page }) => {
    await page.goto('/languages?test=en#placement');
    const test = page.locator('app-level-test');
    await test.locator('label', { hasText: 'Quick check' }).click();
    await test.getByRole('button', { name: /Continue with the English quick check/ }).click();

    // A beginner who doesn't know any answers: A1 fails, so the test stops after 4 questions.
    for (let i = 0; i < 4; i++) {
      await expect(test.getByText('Section 1 of 6')).toBeVisible();
      await test.getByRole('button', { name: 'I don’t know' }).click();
    }

    await expect(test.getByRole('status')).toContainText('Starting out');
    await expect(test.getByText('0 of 4 answers correct.')).toBeVisible();
    await test.getByText('Review your answers (4)').click();
    await expect(test.getByText('Correct answer:').first()).toBeVisible();

    // Switching language goes back to the picker.
    await test.getByRole('button', { name: 'Test another language' }).click();
    await expect(test.getByRole('radio', { name: /Français/ })).toBeVisible();
  });

  test('runs the timed full level test and shows a detailed result', async ({ page }) => {
    await page.goto('/languages?test=es#placement');
    const test = page.locator('app-level-test');
    // Real flags next to each language.
    await expect(test.locator('img[src="flags/es.svg"]')).toHaveCount(2);

    await test.getByRole('button', { name: /Continue with the Spanish level test/ }).click();
    const exam = page.locator('app-full-exam');
    await exam.getByRole('button', { name: /Start the 20-minute test/ }).click();

    await expect(exam.getByRole('timer')).toContainText(/19:5\d/);
    await expect(exam.getByText(/Grammar & vocabulary · Question 1 of \d+/)).toBeVisible();

    // Answer one question, flag it, then jump to the end through the navigator.
    await exam.locator('label:has(input[type=radio])').first().click();
    await exam.getByRole('button', { name: 'Flag for review' }).click();
    await exam.getByRole('button', { name: /^\d+\/\d+$/ }).click();
    const lastNumber = await exam.locator('#exam-navigator button').last().textContent();
    await exam.locator('#exam-navigator button').last().click();
    await expect(exam.getByText(new RegExp(`Question ${lastNumber!.trim()} of`))).toBeVisible();
    await exam.getByRole('button', { name: /Review answers/ }).click();

    await expect(exam.getByText(/1 answered · \d+ unanswered · 1 flagged/)).toBeVisible();
    await exam.getByRole('button', { name: 'Submit my test' }).click();

    await expect(exam.getByRole('status')).toBeVisible();
    await expect(exam.getByText('Score by level')).toBeVisible();
    await expect(exam.getByText('Score by skill')).toBeVisible();
    await exam.getByText(/Review all answers/).click();
    await expect(exam.getByText('Correct answer:').first()).toBeVisible();
  });

  test('protects the dashboard behind sign-in', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/auth\/sign-in\?returnUrl=%2Fdashboard/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  });

  test('validates the sign-up form', async ({ page }) => {
    await page.goto('/auth/sign-up');
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Email').blur();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  });
});

test.describe('assistant', () => {
  test('answers a question with links into the catalogue', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open assistant' }).click();
    const panel = page.getByRole('dialog', { name: 'WOLLYO assistant' });
    await expect(panel).toBeVisible();

    await panel
      .getByRole('textbox', { name: 'Message the assistant' })
      .fill('Any scholarships in Germany?');
    await panel.getByRole('button', { name: 'Send message' }).click();

    const link = panel.getByRole('link', { name: 'Global Masters Scholarship 2027' });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/opportunities\/northlight-global-masters-scholarship$/);
  });

  test('closes with Escape and returns focus to the launcher', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open assistant' }).click();
    await expect(page.getByRole('textbox', { name: 'Message the assistant' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'WOLLYO assistant' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open assistant' })).toBeFocused();
  });
});
