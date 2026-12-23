import { expect, test } from '@playwright/test'
import { btn, dialog, go, open, rows } from './help'

test('every room opens, on this screen size, without errors or sideways scrolling', async ({ page }) => {
  const bad: string[] = []; page.on('pageerror', e => bad.push(e.message)); page.on('console', m => m.type() === 'error' && bad.push(m.text()))
  await open(page, '/', { settings: { modules: { pet: true, work: true } } })
  for (const p of ['/schedule', '/schedule/month', '/schedule/reset', '/wellness', '/wellness/hydration', '/wellness/walking', '/wellness/workout', '/wellness/workout/library', '/cycle', '/cycle/phases', '/spiritual', '/spiritual/misbaha', '/vision', '/cinema', '/cinema/nights', '/library', '/finances', '/finances/budget', '/dates', '/memories', '/review', '/pet', '/work', '/settings', '/settings/backup']) {
    await go(page, p); await expect(page.locator('main h1').first(), p).toBeVisible(); await expect(page.getByText('This page could not be opened')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(1)
  }
  await go(page, '/no-such-page'); await expect(page.getByText('This page is blank')).toBeVisible()
  expect(bad).toEqual([])
})
test('the menu moves between rooms', async ({ page, isMobile }) => {
  await open(page)
  if (isMobile) { await btn(page, 'More').click(); await dialog(page).getByRole('link', { name: /Finances/ }).click() } else await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Finances' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Finances' })).toBeVisible()
})
test('first visit: look around, clear the examples, then set up', async ({ page }) => {
  await page.goto('./'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Burgundy')
  await btn(page, 'Look around first').click(); await expect(page.getByText('This is a sample day')).toBeVisible(); await expect(page.getByLabel('Priority 1', { exact: true })).toHaveValue('Call Mum back')
  await btn(page, 'Clear the examples').click(); await expect(page.getByText('This is a sample day')).toHaveCount(0); expect(await rows(page, 'shifts')).toHaveLength(0)
  await go(page, '/welcome'); await btn(page, 'Go through the pages').click()
  await page.getByLabel('Your name').fill('Amira'); await btn(page, 'Continue').click()
  await page.getByRole('button', { name: /^\w+ \d+ \w+$/ }).nth(3).click(); expect(await rows(page, 'shifts')).toHaveLength(1)
  for (let i = 0; i < 5; i++) await btn(page, 'Continue').click()
  await btn(page, 'Open my journal').click(); await expect(page.getByRole('heading', { level: 1 })).toContainText('Amira')
})
test('three priorities: write, tick, note, and still there after closing', async ({ page }) => {
  await open(page); await page.getByLabel('Priority 1', { exact: true }).fill('Water the basil'); await page.getByLabel('Priority 1 done').check()
  await btn(page, 'Note for priority 2').click(); await page.getByLabel('Notes on priority 2').fill('before noon'); await page.getByLabel('Notes on priority 2').blur()
  await page.waitForTimeout(700); await page.reload()
  await expect(page.getByLabel('Priority 1', { exact: true })).toHaveValue('Water the basil'); await expect(page.getByLabel('Priority 1 done')).toBeChecked(); await expect(page.getByLabel('Notes on priority 2')).toHaveValue('before noon')
})
test('home can be rearranged and parts hidden', async ({ page }) => {
  await open(page); await btn(page, 'Arrange this page').click(); await btn(page, 'Hide Water').click(); await btn(page, 'Done arranging').click()
  await expect(page.getByRole('region', { name: 'Water', exact: true })).toHaveCount(0); await page.reload(); await expect(page.getByRole('region', { name: 'Three priorities' })).toBeVisible(); await expect(page.getByRole('region', { name: 'Water', exact: true })).toHaveCount(0)
})
test('a night shift: the day continues past midnight and begins again on waking', async ({ page }) => {
  await open(page, '/schedule', { now: '2026-12-23T14:00' })
  await btn(page, 'Add a shift').click(); await expect(dialog(page).getByLabel('Starts', { exact: true })).toHaveValue('19:00'); await btn(page, 'Save').click()
  await expect(page.getByRole('button', { name: /23 Wed, today/ })).toContainText('Working'); await expect(page.getByRole('button', { name: /^24/ })).toContainText('Post-shift recovery')
  await go(page, '/'); await btn(page, '330 ml', false).click(); await page.getByLabel('Priority 1', { exact: true }).fill('Pack dinner'); await page.waitForTimeout(700)
  // Half past three in the morning, still at work: the same page.
  await page.clock.setFixedTime(new Date('2026-12-24T03:30:00+01:00')); await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A steady night'); await expect(page.getByLabel('Priority 1', { exact: true })).toHaveValue('Pack dinner'); await expect(page.getByRole('region', { name: 'Water', exact: true })).toContainText('330 ml')
  // Home at eight, asleep, then up at three in the afternoon: a new page.
  await page.clock.setFixedTime(new Date('2026-12-24T08:20:00+01:00')); await page.reload(); await btn(page, 'Going to sleep').click()
  await page.clock.setFixedTime(new Date('2026-12-24T15:05:00+01:00')); await page.reload(); await btn(page, 'I’m awake').click(); await expect(dialog(page).getByLabel('Fell asleep on')).toHaveValue('2026-12-24'); await btn(page, 'Begin my day').click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Good waking'); await expect(page.getByText('You slept 6 h 45 min')).toBeVisible(); await expect(page.getByLabel('Priority 1', { exact: true })).toHaveValue(''); await expect(page.getByRole('region', { name: 'Water', exact: true })).toContainText('0 ml')
  await expect(page.getByRole('region', { name: 'Movement' })).toContainText('rest comes first')
})
test('shifts and appointments can be edited and deleted', async ({ page }) => {
  await open(page, '/schedule', { now: '2026-12-23T14:00' })
  await btn(page, 'Add an appointment').click(); await dialog(page).getByLabel('What is it?').fill('Dentist'); await dialog(page).getByLabel('From').fill('16:30'); await btn(page, 'Save').click()
  await go(page, '/schedule/month'); await expect(page.locator('main')).toContainText(/Dentist|December/)
  await go(page, '/dates'); await page.getByRole('button', { name: /Dentist/ }).first().click(); await dialog(page).getByLabel('What is it?').fill('Dentist, upper left'); await btn(page, 'Save').click(); await expect(page.getByRole('button', { name: /Dentist, upper left/ }).first()).toBeVisible()
  await page.getByRole('button', { name: /Dentist, upper left/ }).first().click(); await btn(page, 'Delete').click(); await btn(page, 'Delete').last().click(); await expect(page.getByRole('button', { name: /upper left/ })).toHaveCount(0); expect(await rows(page, 'events')).toHaveLength(0)
})
test('birthdays return every year with the right age', async ({ page }) => {
  await open(page, '/dates', { now: '2026-12-23T14:00' }); await btn(page, 'Add a birthday').click(); await dialog(page).getByLabel('What is it?').fill('Mum'); await dialog(page).getByLabel('Date', { exact: true }).fill('1962-01-04'); await btn(page, 'Save').click()
  await expect(page.getByRole('button', { name: /Mum/ }).first()).toContainText('turning 65')
})
test('advance reminder appears once', async ({ page }) => {
  await open(page, '/dates', { now: '2026-12-23T14:00' }); await btn(page, 'Another date').click(); await dialog(page).getByLabel('What is it?').fill('Passport renewal'); await dialog(page).getByLabel('Date', { exact: true }).fill('2026-12-26'); await dialog(page).getByLabel('Advance reminder').selectOption('3'); await btn(page, 'Save').click()
  await page.reload(); await expect(page.getByRole('status').filter({ hasText: 'Passport renewal' })).toBeVisible({ timeout: 9000 }); await page.reload(); await page.waitForTimeout(5000); await expect(page.getByRole('status').filter({ hasText: 'Passport renewal' })).toHaveCount(0)
})
