import { expect, test } from '@playwright/test'
import { btn, dialog, go, open, png, rows } from './help'

const NOW = { now: '2026-12-23T16:00' }
test('prayer tiles: pages of Qur’an, week at a glance and rings on Home agree', async ({ page }) => {
  await open(page, '/spiritual', NOW); for (const p of ['Fajr', 'Dhuhr']) await page.getByLabel(`${p} prayed`).check(); await page.getByLabel('2 pages of Qur’an with Fajr').check()
  await expect(page.locator('main')).toContainText('2 of 10 pages'); await expect(btn(page, /23 December 2026, 2 recorded/, false).first()).toBeVisible()
  await go(page, '/'); await expect(page.getByRole('link', { name: 'Prayers, 40 percent' })).toBeVisible(); await expect(page.getByRole('link', { name: 'Qur’an, 20 percent' })).toBeVisible()
  await page.reload(); await expect(page.getByRole('link', { name: 'Prayers, 40 percent' })).toBeVisible()
})
test('Qur’an: turn pages, go to a surah, place is kept', async ({ page }) => {
  await open(page, '/spiritual/quran', NOW); await btn(page, 'Open the Qur’an').click(); const sheet = page.locator('.mushaf'); await expect(sheet).toContainText('سورة'); const first = await sheet.innerText()
  await btn(page, 'Next page').first().click(); await expect(page.getByText('Page 2', { exact: true }).first()).toBeVisible(); expect(await sheet.innerText()).not.toBe(first)
  await page.getByLabel('Surah').selectOption('17'); await expect(page.getByText('Page 293', { exact: true }).first()).toBeVisible(); await btn(page, 'I read to here').click(); expect((await rows(page, 'quran'))[0]).toMatchObject({ page: 293 })
  await btn(page, 'Close').click(); await expect(page.locator('main')).toContainText('Page 293'); await expect(btn(page, 'Continue at page 293')).toBeVisible()
  await btn(page, 'Continue at page 293').click(); await page.getByLabel('Page', { exact: true }).fill('604'); await page.getByLabel('Page', { exact: true }).press('Enter'); await expect(btn(page, 'Next page').first()).toBeDisabled()
})
test('habits: add, tick, count, seven days, edit and remove', async ({ page }) => {
  await open(page, '/habits', NOW); await btn(page, 'New habit').click(); await dialog(page).getByLabel('Name').fill('Vitamins'); await btn(page, 'Save').click(); await page.getByRole('checkbox', { name: 'Vitamins' }).check()
  await btn(page, 'New habit').click(); await dialog(page).getByLabel('Name').fill('Journal lines'); await dialog(page).getByLabel('How much a day').fill('3'); await dialog(page).getByLabel('Of what (optional)').fill('lines'); await btn(page, 'Save').click()
  for (let i = 0; i < 3; i++) await btn(page, 'Journal lines: add 1').click()
  await expect(page.getByRole('checkbox', { name: 'Journal lines' })).toBeChecked(); await expect(page.getByLabel('Vitamins, Wed 23 Dec: done').or(page.getByLabel(/^Vitamins, Wed.*done$/)).first()).toBeVisible()
  await page.reload(); await expect(page.getByRole('checkbox', { name: 'Vitamins' })).toBeChecked(); await go(page, '/'); await expect(page.getByRole('checkbox', { name: 'Vitamins' })).toBeChecked()
  await go(page, '/habits'); await btn(page, 'Edit Vitamins').click(); await btn(page, 'Remove').click(); await btn(page, 'Let it go').click(); await expect(btn(page, 'Edit Vitamins')).toHaveCount(0)
})
test('gentle day keeps the essentials and can be undone', async ({ page }) => {
  await open(page, '/', NOW); await btn(page, 'Gentle day').click(); await expect(page.getByRole('region', { name: 'Movement' })).toHaveCount(0); await expect(page.getByRole('region', { name: 'Three priorities' })).toBeVisible()
  await page.reload(); await btn(page, 'Back to a full day').click(); await expect(page.getByRole('region', { name: 'Movement' })).toBeVisible()
})
test('groceries: several at once, aisles, basket, spending recorded', async ({ page }) => {
  await open(page, '/groceries', NOW); await page.getByLabel(/What do you need/).fill('2 kg tomatoes, milk, pain, shampoo'); await btn(page, 'Add to the list').click()
  for (const a of ['Fruit and vegetables', 'Bakery', 'Dairy and eggs', 'Hygiene and beauty']) await expect(page.getByRole('heading', { name: a })).toBeVisible()
  await expect(page.locator('main')).toContainText('2 kg'); for (const x of ['tomatoes', 'milk', 'pain', 'shampoo']) await page.getByRole('checkbox', { name: x }).check()
  await btn(page, 'Finish shopping').click(); await dialog(page).getByLabel(/Amount in/).fill('38.5'); await btn(page, 'Record it').click(); await expect.poll(() => rows(page, 'tx')).toHaveLength(1); expect((await rows(page, 'tx'))[0]).toMatchObject({ type: 'expense', cat: 'Groceries', date: '2026-12-23' })
  await page.getByRole('group', { name: 'Add again' }).getByRole('button', { name: 'milk' }).click(); await expect(page.getByRole('checkbox', { name: 'milk' })).not.toBeChecked()
})
test('wishlist: picture, words, favourite, bought', async ({ page }) => {
  await open(page, '/wishes', NOW); await page.locator('main input[type=file]').setInputFiles({ name: 'w.png', mimeType: 'image/png', buffer: png }); await expect.poll(() => rows(page, 'wishes')).toHaveLength(1)
  await btn(page, 'Open A picture I liked').click(); await dialog(page).getByLabel('What is it?').fill('Silk scarf'); await dialog(page).getByLabel('Price').fill('120'); await dialog(page).getByLabel('Link').fill('https://example.com/scarf'); await btn(page, 'Save').click()
  await expect(page.getByRole('link', { name: /Shop/ })).toHaveAttribute('href', 'https://example.com/scarf'); await btn(page, 'A favourite: Silk scarf').click(); await page.getByRole('checkbox', { name: 'Bought: Silk scarf' }).click(); await btn(page, 'Bought').click(); await expect(btn(page, 'Open Silk scarf')).toBeVisible()
})
test('nature sounds start, follow her to other rooms, and fall silent for the Qur’an', async ({ page }) => {
  await open(page, '/'); await btn(page, 'Nature sounds').click(); await dialog(page).getByRole('button', { name: /Gentle rain/ }).click(); await expect(dialog(page)).toContainText('Gentle rain is playing'); await page.keyboard.press('Escape')
  await go(page, '/library'); await expect(btn(page, 'Nature sounds, Gentle rain is playing')).toBeVisible(); await go(page, '/spiritual/mushaf'); await expect(btn(page, 'Nature sounds, Gentle rain is playing')).toHaveCount(0)
})
test('a journal from the first edition keeps its records and gains the new parts', async ({ page }) => {
  await open(page, '/', { ...NOW, settings: { water: { goal: 1800, vessel: 'carafe' }, widgets: ['priorities', 'overview', 'water', 'movement', 'reflection', 'sections'] } }); await expect(page.locator('main')).toContainText('of 1.8 L')
  await go(page, '/wellness/hydration'); await expect(page.locator('.vase')).toBeVisible(); await go(page, '/habits'); await expect(btn(page, 'New habit')).toBeVisible()
})
test.describe('with movement', () => {
  test.use({ reducedMotion: 'no-preference' } as any)
  test('petals fall when prayers are complete; Still turns every movement off', async ({ page }) => {
    await open(page, '/spiritual'); await expect(page.locator('html')).toHaveAttribute('data-motion', 'full'); for (const p of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) await page.getByLabel(`${p} prayed`).check()
    await expect(page.getByRole('status').last()).not.toBeEmpty(); await go(page, '/settings/look'); await btn(page, 'Still').click(); await expect(page.locator('html')).toHaveAttribute('data-motion', 'off')
    await go(page, '/spiritual'); await page.waitForTimeout(400); expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
  })
})
