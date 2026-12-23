import { expect, test } from '@playwright/test'
import { btn, dialog, go, open, rows } from './help'

test('water: quick amount, own amount, undo and history', async ({ page }) => {
  await open(page, '/wellness/hydration', { now: '2026-12-23T16:00' }); await btn(page, /^330/, false).click(); await page.getByLabel('Another amount in millilitres').fill('420'); await page.getByLabel('Another amount in millilitres').press('Enter')
  await expect(page.locator('main')).toContainText('750 ml'); await btn(page, 'Undo').last().click(); await expect(page.locator('main')).toContainText('330 ml'); expect(await rows(page, 'water')).toHaveLength(1)
})
test('walking: minutes add up and can be corrected', async ({ page }) => {
  await open(page, '/wellness/walking', { now: '2026-12-23T16:00' }); await btn(page, '+ 10 min').click(); await btn(page, '+ 5 min').click(); await expect(page.locator('main')).toContainText('15 of 30 minutes')
  await page.getByRole('listitem').getByRole('button', { name: /10 min/ }).click(); await dialog(page).getByLabel('Minutes').fill('20'); await btn(page, 'Save').click(); await expect(page.locator('main')).toContainText('25 of 30 minutes')
})
test('skincare: product with opening date, routine and tick', async ({ page }) => {
  await open(page, '/wellness/skincare/shelf', { now: '2026-12-23T16:00' }); await btn(page, 'Add a product').first().click(); await dialog(page).getByLabel('Product name').fill('Rose cream'); await dialog(page).getByLabel('Opened on').fill('2026-07-10'); await dialog(page).getByLabel('Months after opening').fill('6'); await btn(page, 'Save').click()
  await expect(page.locator('main')).toContainText('is best used by 10 Jan 2027')
  await go(page, '/wellness/skincare'); await btn(page, 'Use a simple start').first().click(); await page.getByRole('checkbox').first().check(); await page.reload(); await expect(page.getByRole('checkbox').first()).toBeChecked()
})
test('workouts: weekly suggestion never lands after a night shift', async ({ page }) => {
  await open(page, '/schedule', { now: '2026-12-21T12:00' }); await btn(page, 'Add a shift').click(); await btn(page, 'Save').click(); await expect.poll(() => rows(page, 'shifts')).toHaveLength(1)
  await go(page, '/wellness/workout'); await btn(page, 'Suggest my week').click(); await expect.poll(async () => (await rows(page, 'plans')).length).toBe(3)
  expect((await rows(page, 'plans')).map(p => p.date)).not.toContain('2026-12-22')
})
test('workout player: timer counts, pauses, session is recorded', async ({ page }) => {
  await open(page, '/workout/play/A-s'); await btn(page, 'Begin').click()
  let timed = false
  for (let i = 0; i < 12 && !timed; i++) { if (await btn(page, 'Start the timer').isVisible()) { const n = page.locator('main p.num'), a = await n.textContent(); await btn(page, 'Start the timer').click(); await page.waitForTimeout(2300); const b = await n.textContent(); expect(b).not.toBe(a); await btn(page, 'Pause').click(); const c = await n.textContent(); await page.waitForTimeout(1300); expect(await n.textContent()).toBe(c); await btn(page, 'Resume').click(); await btn(page, 'Done early').click(); timed = true } else if (await btn(page, 'I’m ready').isVisible()) await btn(page, 'I’m ready').click(); else await btn(page, 'Set done').click() }
  expect(timed).toBe(true)
  if (await btn(page, 'I’m ready').isVisible()) await btn(page, 'I’m ready').click()
  await btn(page, 'Finish here').click(); await btn(page, 'Just right').click(); await btn(page, 'Save this session').click()
  await expect(page).toHaveURL(/workout\/progress/); expect((await rows(page, 'workouts'))[0].feel).toBe('Just right')
})
test('workout level: offered only after comfortable sessions', async ({ page }) => {
  await open(page, '/wellness/workout/progress'); await expect(page.locator('main')).toBeVisible(); const before = await page.locator('main').innerText()
  await page.evaluate(() => new Promise<void>(ok => { const r = indexedDB.open('burgundy-journal'); r.onsuccess = () => { const t = r.result.transaction('records', 'readwrite'); for (let i = 0; i < 6; i++) t.objectStore('records').put({ k: 'workouts:x' + i, c: 'workouts', v: { id: 'x' + i, date: `2026-12-0${i + 1}`, at: `2026-12-0${i + 1}T12:00`, session: 'A', title: 'A', minutes: 20, level: 1, kind: 'full', feel: 'Easy', sets: 6, done: [] } }); t.oncomplete = () => { r.result.close(); ok() } } }))
  await page.reload(); await page.waitForTimeout(500); let text = await page.locator('main').innerText(); await go(page, '/wellness/workout'); text += await page.locator('main').innerText()
  expect(before).not.toMatch(/You look ready for/); expect(text).toMatch(/You look ready for/)
})
test('exercise library: search and full page', async ({ page }) => {
  await open(page, '/wellness/workout/library'); await page.getByLabel('Search exercises').fill('bridge'); await page.getByRole('link', { name: /Glute bridge/ }).first().click()
  for (const h of ['Starting position', 'Step by step', 'Breathing', 'Common mistakes', 'Keeping it safe', 'Easier', 'Video demonstration']) await expect(page.getByRole('heading', { name: h })).toBeVisible()
})
test('cycle: estimate, daily notes, edit, delete everything', async ({ page }) => {
  await open(page, '/cycle', { now: '2026-12-23T16:00' }); await btn(page, 'Other dates').click(); await dialog(page).getByLabel('First day').fill('2026-12-10'); await dialog(page).getByLabel('Last day').fill('2026-12-14'); await btn(page, 'Save').click()
  await expect(page.locator('main')).toContainText('Around Thursday 7 January'); await expect(page.locator('main')).toContainText('Day 14')
  await go(page, '/cycle/today'); await page.getByRole('radiogroup', { name: 'Cramps' }).getByRole('radio', { name: 'Mild' }).click(); await page.getByRole('group', { name: 'Mood' }).getByRole('button').nth(3).click(); expect((await rows(page, 'cyclelog'))[0]).toMatchObject({ mood: 4, sym: { Cramps: 1 } })
  await go(page, '/cycle/history'); await page.getByRole('button', { name: /10 Dec 2026/ }).click(); await dialog(page).getByLabel('First day').fill('2026-12-11'); await btn(page, 'Save').click(); await expect(page.getByRole('button', { name: /11 Dec 2026/ })).toBeVisible()
  await go(page, '/cycle/privacy'); await btn(page, 'Delete all cycle data').click(); await btn(page, 'Delete everything here').click(); await expect.poll(async () => (await rows(page, 'periods')).length + (await rows(page, 'cyclelog')).length).toBe(0)
})
test('prayer: tick, times, menstruation mode hides and stops everything', async ({ page }) => {
  await open(page, '/spiritual', { now: '2026-12-23T12:21', settings: { spirit: { lat: '36.8065', lng: '10.1815', remind: true } } }); await page.getByLabel('Fajr prayed').check()
  await expect(page.getByRole('status').filter({ hasText: 'It is time for Dhuhr' })).toBeVisible({ timeout: 9000 })
  await page.getByRole('switch', { name: /Menstruation mode/ }).check(); await expect(page.getByText('Prayer is resting for now')).toBeVisible(); await expect(page.getByLabel('Fajr prayed')).toHaveCount(0); await expect(page.locator('main')).not.toContainText(/missed (prayer|day)/i)
  await page.evaluate(() => localStorage.removeItem('burgundy-journal:fired')); await page.reload(); await page.waitForTimeout(5000); await expect(page.getByText('It is time for')).toHaveCount(0)
  await go(page, '/spiritual/adhkar'); await expect(page.getByRole('button', { name: /Count one|Complete/ }).first()).toBeVisible()
  await go(page, '/spiritual/preferences'); await page.getByRole('switch', { name: /Menstruation mode/ }).uncheck(); await go(page, '/spiritual/prayer'); await expect(page.getByLabel('Fajr prayed')).toBeChecked()
})
for (const [kind, name] of [['misbaha', 'Misbaha'], ['istighfar', 'Istighfar']]) test(`${name}: count, target, keep, reset asks first`, async ({ page }) => {
  await open(page, `/spiritual/${kind}`); const tap = page.getByRole('button', { name: /^Count one/ }); for (let i = 0; i < 7; i++) await tap.click(); await expect(tap).toHaveAccessibleName(/\. 7/); await page.reload(); await expect(tap).toHaveAccessibleName(/\. 7/)
  await btn(page, 'Reset').click(); await btn(page, 'Keep it').click(); await expect(tap).toHaveAccessibleName(/\. 7/); await btn(page, 'Finish and keep').click(); await expect(tap).toHaveAccessibleName(/\. 0/); expect((await rows(page, 'dhikrlog'))[0]).toMatchObject({ kind, count: 7 })
  await tap.click(); await btn(page, 'Reset').click(); await dialog(page).getByRole('button', { name: 'Reset' }).click(); await expect(tap).toHaveAccessibleName(/\. 0/)
})
test('adhkar: five each, Arabic with transliteration, completion is remembered, five can be changed', async ({ page }) => {
  await open(page, '/spiritual/adhkar', { now: '2026-12-23T09:00' }); await expect(page.getByRole('list', { name: 'The five adhkar' }).getByRole('listitem')).toHaveCount(5); await expect(page.locator('.arabic')).toContainText(/\p{Script=Arabic}{5}/u)
  await btn(page, /Count one/).click(); await expect(page.locator('main')).toContainText('1 of 5 complete'); await page.reload(); await expect(page.locator('main')).toContainText('1 of 5 complete')
  await btn(page, 'Choose the five').click(); await page.getByLabel('Dhikr 1', { exact: true }).selectOption('radeetu'); await btn(page, 'Done choosing').click(); await expect(page.getByRole('heading', { name: 'I am pleased with Allah as my Lord' })).toBeVisible()
  await btn(page, 'Evening adhkar').click(); await expect(page.getByRole('list', { name: 'The five adhkar' }).getByRole('listitem')).toHaveCount(5)
})
test('Qur’an place and a personal dua are kept', async ({ page }) => {
  await open(page, '/spiritual/quran'); await btn(page, 'Record reading').click(); await dialog(page).getByLabel('Now at page').fill('293'); await btn(page, 'Save').click(); await expect(page.locator('main')).toContainText('Page 293')
  await go(page, '/spiritual/writing'); await btn(page, 'Write something').click(); await dialog(page).getByLabel('Your words').fill('For ease in the long nights'); await btn(page, 'Save').click(); await expect(page.locator('main')).toContainText('For ease in the long nights')
})
