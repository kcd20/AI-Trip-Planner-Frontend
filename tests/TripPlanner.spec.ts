/* eslint-disable testing-library/prefer-screen-queries */
import { expect, Page, test } from '@playwright/test';

import generated from './fixtures/osakaTrip.json';

/**
 * The main flow, end to end in a real browser, with the backend's AI
 * responses canned so it's quick, free and doesn't depend on Gemini.
 * Runs against the local dev server (see playwright.config.ts).
 */

/** what "Change with AI" returns for day 1 */
const refinedDay = {
  ...generated.itinerary.days[0],
  title: 'Markets and canals',
  slots: [
    {
      id: 'd1-morning',
      period: 'morning',
      area: 'Nipponbashi',
      travel: 'Take the Sennichimae Line to Nipponbashi Station.',
      items: [
        {
          id: 'r1',
          place: 'Kuromon Ichiba Market',
          note: 'Grilled seafood and fruit stalls.',
          station: 'Nipponbashi (Sennichimae Line)',
        },
      ],
    },
  ],
};

/** who, interests, getting around and flights are all optional */
const skipOptionalSteps = async (page: Page) => {
  for (let step = 0; step < 4; step += 1) {
    // each Skip shows the next step, so the clicks must happen in order
    // eslint-disable-next-line no-await-in-loop
    await page.getByRole('button', { name: 'Skip' }).click();
  }
};

test('plans, edits and downloads a trip', async ({ page }) => {
  let profileSent: unknown;
  await page.route('**/generate', async (route) => {
    profileSent = route.request().postDataJSON().profile;
    await route.fulfill({ json: generated });
  });
  await page.route('**/generate/refine', (route) =>
    route.fulfill({ json: { day: refinedDay } })
  );

  await page.goto('/');

  // Where, with a day trip
  await page.getByRole('combobox', { name: 'Prefectures' }).click();
  await page.getByRole('option', { name: 'Osaka' }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Yes, plan some' }).click();
  await page
    .getByRole('group', { name: 'Any you have in mind?' })
    .getByRole('button', { name: 'Nara' })
    .click();
  await page.getByRole('button', { name: 'Next' }).click();

  // When
  await page.getByRole('button', { name: 'Not sure yet' }).click();
  await page.getByRole('textbox', { name: 'Trip length' }).fill('2');
  await page.getByRole('button', { name: 'Next' }).click();

  await skipOptionalSteps(page);

  // Review
  await expect(page.getByText('Osaka · Day trips: Nara')).toBeVisible();
  await page.getByRole('button', { name: 'Generate trip' }).click();

  const trip = page.getByTestId('TripDetailsComponent');
  await expect(trip).toBeVisible();
  expect(profileSent).toEqual({
    destinations: ['Osaka'],
    lengthOfTrip: 2,
    dayTrips: true,
    dayTripPicks: ['Nara'],
  });

  // stations, directions and the day trip are shown
  const day1 = page.getByRole('article').first();
  const day2 = page.getByRole('article').nth(1);
  await expect(day1).toContainText('Osakajokoen (JR Osaka Loop Line)');
  await expect(day1).toContainText('Take the JR Osaka Loop Line');
  await expect(day2).toContainText('Day trip to Nara');

  // nothing pushes the page wider than the screen (which zooms phones out)
  const { pageWidth, screenWidth } = await page.evaluate(() => ({
    pageWidth: document.documentElement.scrollWidth,
    screenWidth: document.documentElement.clientWidth,
  }));
  expect(pageWidth).toBeLessThanOrEqual(screenWidth);

  // edit mode
  await page.getByRole('button', { name: 'Edit itinerary' }).click();

  // change a note, remove a place, then undo the removal
  await day1.getByRole('button', { name: 'Edit Osaka Castle' }).click();
  await day1.getByRole('textbox', { name: 'Note' }).fill('Go early.');
  await day1.getByRole('button', { name: 'Save place' }).click();
  await expect(day1).toContainText('Go early.');

  await day1.getByRole('button', { name: 'Remove Nishinomaru Garden' }).click();
  await expect(day1).not.toContainText('Nishinomaru Garden');
  await page.getByRole('button', { name: /^Undo/ }).click();
  await expect(day1).toContainText('Nishinomaru Garden');
  await expect(day1).toContainText('Go early.');

  // change the day with AI
  await day1.getByRole('button', { name: 'Change with AI' }).click();
  await day1.getByRole('button', { name: 'Change day' }).click();
  await expect(day1).toContainText('Kuromon Ichiba Market');
  await expect(day1).not.toContainText('Osaka Castle');
  await expect(
    page.getByRole('alert').filter({ hasText: 'Day 1 changed' })
  ).toBeVisible();

  // leaving with unsaved changes asks first
  await page.getByTestId('NavbarTitleComponent').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Discard unsaved changes?');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(trip).toBeVisible();

  await page.getByRole('button', { name: 'Done editing' }).click();

  // the PDF downloads
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);

  // Edit details throws the itinerary away only once confirmed
  await page.getByRole('button', { name: 'Edit details' }).click();
  await dialog.getByRole('button', { name: 'Discard and edit' }).click();
  await expect(trip).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'Generate trip' })
  ).toBeVisible();
});

test('shows an error when the trip planner fails', async ({ page }) => {
  await page.route('**/generate', (route) =>
    route.fulfill({ status: 500, json: { error: 'Something went wrong' } })
  );

  await page.goto('/');
  await page.getByRole('combobox', { name: 'Prefectures' }).click();
  await page.getByRole('option', { name: 'Tokyo' }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Not sure yet' }).click();
  await page.getByRole('textbox', { name: 'Trip length' }).fill('3');
  await page.getByRole('button', { name: 'Next' }).click();
  await skipOptionalSteps(page);
  await page.getByRole('button', { name: 'Generate trip' }).click();

  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByTestId('TripDetailsComponent')).toHaveCount(0);
  // the answers are kept, so they can try again
  await expect(
    page.getByRole('button', { name: 'Generate trip' })
  ).toBeEnabled();
});
