import { test, expect } from '@playwright/test';

// Contact form validation — client-side only, never submits real data
// (a valid submission would write to the live Firestore project).
// The inputs carry native required/type=email constraints, so invalid input
// is blocked by the browser before React's backstop validation runs.
test.describe('Contact form validation', () => {
  test('empty submit is blocked and nothing is sent', async ({ page }) => {
    await page.goto('/#contact');
    const form = page.locator('form');
    await expect(form).toBeVisible();
    await page.getByRole('button', { name: 'SUBMIT ENQUIRY' }).click();
    // Native required-validation blocks the submit event entirely
    expect(await form.evaluate((el) => el.checkValidity())).toBe(false);
    // Nothing was submitted: no success view, form still showing
    await expect(page.getByText('Enquiry Submitted Successfully')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'SUBMIT ENQUIRY' })).toBeVisible();
  });

  test('invalid email is blocked and nothing is sent', async ({ page }) => {
    await page.goto('/#contact');
    await page.getByPlaceholder('Full Name').fill('E2E Test Client');
    await page.getByPlaceholder('Email Address').fill('not-an-email');
    const email = page.getByPlaceholder('Email Address');
    expect(await email.evaluate((el) => el.checkValidity())).toBe(false);
    await page.getByRole('button', { name: 'SUBMIT ENQUIRY' }).click();
    await expect(page.getByText('Enquiry Submitted Successfully')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'SUBMIT ENQUIRY' })).toBeVisible();
  });

  test('valid form submission shows success message (network mocked)', async ({ page }) => {
    // Intercept live Firestore & EmailJS requests so CI never writes fake leads or sends real emails.
    // Abort Firestore WebChannel immediately (so addDoc falls back cleanly without hanging)
    // and fulfill EmailJS with 200 OK to verify the end-to-end success flow.
    await page.route('https://firestore.googleapis.com/**', (route) => route.abort('failed'));
    await page.route('https://api.emailjs.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/plain', body: 'OK' })
    );

    await page.goto('/#contact');
    await expect(page.getByRole('button', { name: 'SUBMIT ENQUIRY' })).toBeVisible();

    // Fill out the form with valid data
    await page.getByPlaceholder('Full Name').fill('E2E Test Client');
    await page.getByPlaceholder('Email Address').fill('test@example.com');
    await page.getByPlaceholder('Telephone').fill('+251 987 654 321');
    await page.getByPlaceholder('Tell us about your enquiry').fill('This is an automated e2e test enquiry to verify the contact form and EmailJS integration.');

    // Submit the form
    await page.getByRole('button', { name: 'SUBMIT ENQUIRY' }).click();

    // Wait for success message (indicates form was submitted and processed)
    await expect(page.getByText('Enquiry Submitted Successfully')).toBeVisible({ timeout: 15000 });
    
    // Verify the success message shows the client's name
    await expect(page.getByText(/E2E Test Client/)).toBeVisible();
    
    // Verify the "Send Another Enquiry" button is shown
    await expect(page.getByRole('button', { name: 'Send Another Enquiry' })).toBeVisible();
  });
});
