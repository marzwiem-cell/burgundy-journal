import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { btn, dialog, epub, go, open, pdf, png, rows } from './help'

const item = (page: Page, name: RegExp) => page.locator('[data-board]').getByRole('button', { name })
async function newBoard(page: Page) { await open(page, '/vision'); await btn(page, 'New board').click(); await dialog(page).getByLabel('Name').fill('Spring 2027'); await btn(page, 'Create').click(); await expect(page.getByRole('heading', { level: 1, name: 'Spring 2027' })).toBeVisible() }

test('vision board: upload, words, drag, resize, layers, save as picture, still there after closing', async ({ page }) => {
  await newBoard(page); await btn(page, 'Picture').click(); await dialog(page).locator('input[type=file]').first().setInputFiles({ name: 'rose.png', mimeType: 'image/png', buffer: png })
  await expect(item(page, /Picture, selected/)).toBeVisible(); await btn(page, 'Words').click(); await page.locator('[data-panel]').getByLabel('Words').fill('Slow mornings')
  // The board fills its frame exactly.
  const fit = await page.locator('[data-board]').evaluate(b => [b.getBoundingClientRect().width, b.parentElement!.getBoundingClientRect().width]); expect(Math.abs(fit[0] - fit[1])).toBeLessThan(1.5)
  const w = item(page, /Slow mornings/), before = (await rows(page, 'vitems')).find(i => i.type === 'text'); await w.scrollIntoViewIfNeeded(); let r = (await w.boundingBox())!
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2 + 40, r.y + r.height / 2 + 30, { steps: 4 }); await page.mouse.up()
  await expect.poll(async () => (await rows(page, 'vitems')).find(i => i.type === 'text').x).toBeGreaterThan(before.x + 20)
  await page.locator('[data-resize]').scrollIntoViewIfNeeded(); const h = (await page.locator('[data-resize]').boundingBox())!; await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await page.mouse.down(); await page.mouse.move(h.x + h.width / 2 + 35, h.y + h.height / 2 + 10, { steps: 4 }); await page.mouse.up()
  await expect.poll(async () => (await rows(page, 'vitems')).find(i => i.type === 'text').w).toBeGreaterThan(before.w + 20)
  await btn(page, 'Send to back').click(); const l = await rows(page, 'vitems'); expect(l.find(i => i.type === 'text').z).toBeLessThan(l.find(i => i.type === 'image').z)
  const [d] = await Promise.all([page.waitForEvent('download'), btn(page, 'Save as picture').click()]); const f = await readFile(await d.path()); expect(d.suggestedFilename()).toBe('spring-2027.png'); expect(f.readUInt32BE(16)).toBeGreaterThanOrEqual(1800)
  await page.reload(); await expect(item(page, /Slow mornings/)).toBeVisible(); await expect(page.locator('[data-board] img')).toBeVisible()
  await item(page, /Slow mornings/).focus(); await page.keyboard.press('Delete'); await expect(item(page, /Slow mornings/)).toHaveCount(0); await btn(page, 'Undo').last().click(); await expect(item(page, /Slow mornings/)).toBeVisible()
})
test('vision board: a picture found online is copied in with its credit', async ({ page }) => {
  await page.route('https://commons.wikimedia.org/**', r => r.fulfill({ json: { query: { pages: { 9: { pageid: 9, index: 1, title: 'File:Peony.jpg', imageinfo: [{ mime: 'image/jpeg', thumburl: 'https://upload.wikimedia.org/x/500px-Peony.jpg', descriptionurl: 'https://commons.wikimedia.org/wiki/File:Peony.jpg', extmetadata: { Artist: { value: '<a href="#">Jane Doe</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }] } } } }, headers: { 'access-control-allow-origin': '*' } }))
  await page.route('https://upload.wikimedia.org/**', r => r.fulfill({ body: png, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' } }))
  await newBoard(page); await btn(page, 'Picture').click(); await page.getByRole('tab', { name: 'Search online' }).click(); await dialog(page).getByLabel('Search for pictures').fill('peony'); await dialog(page).getByRole('button', { name: 'Search', exact: true }).click(); await dialog(page).getByRole('img', { name: 'Peony' }).click()
  await expect(page.getByText('Picture: Jane Doe, CC BY-SA 4.0')).toBeVisible(); expect((await rows(page, 'images'))).toHaveLength(1)
})
const wiki = async (page: Page) => {
  await page.route('https://en.wikipedia.org/**', r => r.fulfill({ json: { query: { pages: [{ pageid: 5, index: 1, title: 'Paper Moon (1973 film)', description: '1973 American comedy-drama film', extract: 'A film about a girl and a con man.', canonicalurl: 'https://en.wikipedia.org/wiki/Paper_Moon_(film)', pageprops: { wikibase_item: 'Q1' } }, { pageid: 6, index: 2, title: 'Someone', description: 'American film director' }] } }, headers: { 'access-control-allow-origin': '*' } }))
  await page.route('https://www.wikidata.org/**', r => r.fulfill({ json: r.request().url().includes('labels') ? { entities: { Q2: { labels: { en: { value: 'comedy film' } } } } } : { entities: { Q1: { claims: { P2047: [{ mainsnak: { datavalue: { value: { amount: '+102' } } } }], P136: [{ mainsnak: { datavalue: { value: { id: 'Q2' } } } }] } } } }, headers: { 'access-control-allow-origin': '*' } }))
}
test('films: search, watchlist, movie night, rating and review', async ({ page }) => {
  await wiki(page); await open(page, '/cinema/search', { now: '2026-12-23T16:00' }); await page.getByLabel('Film title').fill('paper moon'); await btn(page, 'Search').last().click()
  await expect(page.getByRole('heading', { name: 'Paper Moon' })).toBeVisible(); await expect(page.locator('main')).toContainText('1973 · 1 h 42 min · Comedy'); await expect(page.getByRole('heading', { name: 'Someone' })).toHaveCount(0)
  await btn(page, 'Add to watchlist').click(); await btn(page, 'On your list').click(); await btn(page, 'Plan a movie night').click(); await btn(page, 'Save').click(); await expect.poll(async () => (await rows(page, 'films'))[0].status).toBe('scheduled'); expect((await rows(page, 'nights'))[0].title).toBe('Paper Moon')
  await go(page, '/cinema'); await page.getByRole('button', { name: /Paper Moon/ }).first().click(); await dialog(page).getByRole('button', { name: 'Watched', exact: true }).click(); await dialog(page).getByLabel('Your review').fill('The last scene stayed with me.'); await dialog(page).getByLabel(/^4 /).first().click()
  await expect.poll(async () => (await rows(page, 'films'))[0]).toMatchObject({ status: 'watched', watched: '2026-12-23', rating: 4, review: 'The last scene stayed with me.' })
})
test('films: when the catalogue is unreachable, it says so and offers another way', async ({ page }) => {
  await page.route('https://en.wikipedia.org/**', r => r.abort()); await open(page, '/cinema/search'); await page.getByLabel('Film title').fill('Amelie'); await btn(page, 'Search').last().click(); await expect(page.getByRole('alert')).toContainText('could not be reached')
  await btn(page, 'Add “Amelie” by hand').click(); await btn(page, 'Save').click(); await expect(dialog(page).getByRole('heading', { name: 'Amelie' })).toBeVisible()
})
test('books: search, shelf, page progress, quotation, own shelf', async ({ page }) => {
  await page.route('https://openlibrary.org/**', r => r.fulfill({ json: r.request().url().includes('search.json') ? { docs: [{ key: '/works/OL1W', title: 'The Enchanted April', author_name: ['Elizabeth von Arnim'], first_publish_year: 1922, number_of_pages_median: 240 }] } : { description: 'Four women rent a castle.' }, headers: { 'access-control-allow-origin': '*' } }))
  await open(page, '/library/search'); await page.getByLabel('Title, author or ISBN').fill('enchanted april'); await btn(page, 'Search').last().click(); await btn(page, 'Reading now').click(); await btn(page, 'On your shelf').click()
  await expect(dialog(page)).toContainText('Four women rent a castle.'); await dialog(page).getByLabel('Page, of 240').fill('60'); await btn(page, 'Save my place').click(); await expect(dialog(page)).toContainText('25% read')
  await btn(page, 'Add a quotation').click(); await dialog(page).getByLabel('Words').fill('To those who appreciate wisteria'); await btn(page, 'Save').click(); await btn(page, 'Done').click()
  await go(page, '/library/quotes'); await expect(page.locator('main')).toContainText('To those who appreciate wisteria'); await go(page, '/library'); await btn(page, 'New shelf').click(); await dialog(page).getByLabel('Name').fill('Rainy days'); await btn(page, 'Save').click(); await expect(btn(page, 'Rainy days')).toBeVisible()
})
const bookFile = (page: Page, name: string, mimeType: string, buffer: Buffer) => page.locator('main input[type=file]').first().setInputFiles({ name, mimeType, buffer })
test('PDF: add, turn pages, bookmark, highlight with a note, place remembered', async ({ page }) => {
  await open(page, '/library'); await bookFile(page, 'novel.pdf', 'application/pdf', pdf()); await expect(dialog(page)).toContainText('5 pages'); await expect(dialog(page).getByRole('heading', { name: 'Test Novel' })).toBeVisible(); await btn(page, 'Open in the reading room').click()
  await expect(page.locator('footer')).toContainText('Page 1'); await btn(page, 'Next page').click(); await btn(page, 'Next page').click(); await expect(page.locator('footer')).toContainText('Page 3'); await btn(page, 'Bookmark this page').click()
  const line = page.locator('.pdf-text span').filter({ hasText: 'worth keeping on page 3' }); await expect(line).toBeVisible(); await line.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection()!; s.removeAllRanges(); s.addRange(r) })
  await btn(page, 'Add a note').click(); await dialog(page).getByLabel('Your note').fill('Remember this'); await btn(page, 'Done').click(); await expect(page.locator('[data-hl]').first()).toBeVisible(); expect((await rows(page, 'marks')).find(m => m.kind === 'highlight')).toMatchObject({ note: 'Remember this', text: 'A sentence worth keeping on page 3.' })
  await btn(page, 'Next page').click(); await expect(page.locator('footer')).toContainText('Page 4'); await page.waitForTimeout(400); await page.reload(); await expect(page.locator('footer')).toContainText('Page 4')
  await btn(page, 'Contents, bookmarks and notes').click(); await dialog(page).getByRole('tab', { name: /^Bookmarks/ }).click(); await dialog(page).getByRole('button', { name: 'Page 3' }).click(); await expect(page.locator('footer')).toContainText('Page 3'); await expect(page.locator('[data-hl]').first()).toBeVisible()
  await btn(page, 'Back to the Library').click(); await expect(page.locator('main')).toContainText('60%')
})
test('EPUB: add, contents, turn pages, text size, highlight, place remembered', async ({ page }) => {
  await open(page, '/library'); await bookFile(page, 'garden.epub', 'application/epub+zip', await epub()); await expect(dialog(page).getByRole('heading', { name: 'The Quiet Garden' })).toBeVisible(); await btn(page, 'Open in the reading room').click()
  const foot = page.locator('footer'), text = page.frameLocator('[data-epub] iframe').first(); await expect(foot).toContainText('The Gate'); await expect(text.getByText('Paragraph 1 of chapter 1.')).toBeVisible()
  await btn(page, 'Contents, bookmarks and notes').click(); await btn(page, 'The Lamps').click(); await expect(foot).toContainText('The Lamps'); await btn(page, 'Next page').click(); await expect(foot).toContainText(/[23] of/); await btn(page, 'Bookmark this page').click()
  await btn(page, 'Text and page settings').click(); await dialog(page).getByLabel(/Text size/).fill('26'); await btn(page, 'Dark').click(); await expect.poll(() => page.frameLocator('[data-epub] iframe').first().locator('body').evaluate(b => getComputedStyle(b).fontSize)).toBe('26px'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  await expect(foot).toContainText('The Lamps')
  // Select a paragraph that is on the visible page.
  await page.evaluate(() => { const f = document.querySelector<HTMLIFrameElement>('[data-epub] iframe')!, w = f.contentWindow!, box = document.querySelector('[data-epub]')!.getBoundingClientRect(), o = f.getBoundingClientRect(); const p = [...f.contentDocument!.querySelectorAll('p')].find(p => { const r = p.getBoundingClientRect(); return r.left + o.left >= box.left - 1 && r.right + o.left <= box.right + 1 })!; const r = f.contentDocument!.createRange(); r.selectNodeContents(p); const s = w.getSelection()!; s.removeAllRanges(); s.addRange(r) })
  await btn(page, 'Highlight in rose').click(); await expect.poll(async () => (await rows(page, 'marks')).filter(m => m.kind === 'highlight').length).toBe(1); await expect(page.locator('[data-epub] svg .bj-hl, [data-epub] svg g').first()).toBeAttached()
  await btn(page, 'Next page').click(); await page.waitForTimeout(900); const pos = (await rows(page, 'books'))[0].pos; await page.reload(); await expect(foot).toContainText('The Lamps'); await page.waitForTimeout(1200); expect((await rows(page, 'books'))[0].pos.split('/')[2]).toBe(pos.split('/')[2]); expect(await rows(page, 'marks')).toHaveLength(2)
})
test('a file that is not a book is refused politely', async ({ page }) => { await open(page, '/library'); await bookFile(page, 'x.pdf', 'application/pdf', Buffer.from('hello')); await expect(page.getByText('Only PDF and EPUB files')).toBeVisible(); expect(await rows(page, 'books')).toHaveLength(0) })

test('finances: exact sums, funds, goal linked to a board, planned payment', async ({ page }) => {
  await open(page, '/finances', { now: '2026-12-23T16:00' }); const add = async (n: string, b: string) => { await btn(page, b).first().click(); await dialog(page).getByLabel(/^Amount/).fill(n); await btn(page, 'Save').click(); await expect(page.getByRole('dialog')).toHaveCount(0) }
  await add('1250.5', 'Income'); await add('0.1', 'Expense'); await add('0.2', 'Expense'); await add('49.955', 'Expense')
  await expect(page.locator('main')).toContainText('50.255 TND'); await expect(page.locator('main')).toContainText('1,200.245 TND')
  await go(page, '/finances/savings'); await btn(page, 'New fund or goal').click(); await dialog(page).getByLabel('Name').fill('Lisbon'); await dialog(page).getByLabel(/^Target/).fill('1000'); await dialog(page).getByLabel('Hoped for by').fill('2027-04-01'); await btn(page, 'Save').click()
  await btn(page, 'Add money').click(); await dialog(page).getByLabel(/^Amount/).fill('200'); await btn(page, 'Save').click(); await expect(page.locator('main')).toContainText('200 TND a month for 4 months'); await btn(page, 'Take money out').click(); await dialog(page).getByLabel(/^Amount/).fill('500'); await btn(page, 'Save').click(); await expect(dialog(page)).toContainText('There is 200 TND in this fund.'); await page.keyboard.press('Escape')
  await go(page, '/finances/calendar'); await btn(page, 'Plan a payment').click(); await dialog(page).getByLabel('What for').fill('Rent'); await dialog(page).getByLabel(/^Amount/).fill('600'); await dialog(page).getByLabel('First date').fill('2026-10-31'); await btn(page, 'Save').click(); await expect(page.getByRole('button', { name: /31 December.*Rent planned|Rent planned/ }).first()).toBeVisible()
  await go(page, '/finances/report'); const [d] = await Promise.all([page.waitForEvent('download'), btn(page, 'This month as a spreadsheet').click()]); expect((await readFile(await d.path(), 'utf8'))).toContain('-49.955')
})
test('a memory with a photo', async ({ page }) => {
  await open(page, '/memories'); await btn(page, 'Keep a memory').first().click(); await dialog(page).getByRole('textbox').nth(1).fill('Tea on the balcony'); await dialog(page).locator('input[type=file]').first().setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png }); await expect(dialog(page).locator('img').first()).toBeVisible(); await dialog(page).getByRole('button', { name: /Save|Keep/ }).last().click()
  await expect(page.locator('main article')).toContainText('Tea on the balcony'); await page.reload(); await expect(page.locator('main article img')).toBeVisible()
})
test('backup, erase, restore: words, photos and books all return', async ({ page }) => {
  await newBoard(page); await btn(page, 'Picture').click(); await dialog(page).locator('input[type=file]').first().setInputFiles({ name: 'rose.png', mimeType: 'image/png', buffer: png }); await expect(page.locator('[data-board] img')).toBeVisible()
  await go(page, '/library'); await bookFile(page, 'novel.pdf', 'application/pdf', pdf()); await expect(dialog(page)).toContainText('5 pages'); await btn(page, 'Done').click()
  await page.evaluate(() => { const k = 'burgundy-journal:settings', s = JSON.parse(localStorage.getItem(k)!); localStorage.setItem(k, JSON.stringify({ ...s, tmdbKey: 'secret-key-123' })) }); await page.reload(); await go(page, '/settings/backup')
  const [d] = await Promise.all([page.waitForEvent('download'), btn(page, 'Everything, with photos and books').click()]); const file = await readFile(await d.path()); expect(file.toString()).not.toContain('secret-key-123')
  await btn(page, 'Erase the whole journal').click(); await expect(btn(page, 'Erase everything')).toBeDisabled(); await dialog(page).getByLabel('Type ERASE to confirm').fill('ERASE'); await btn(page, 'Erase everything').click(); await expect.poll(async () => (await rows(page, 'boards')).length + (await rows(page, 'books')).length).toBe(0)
  await page.evaluate(() => { localStorage.setItem('burgundy-journal:settings', '{"onboarded":true}') }); await page.reload(); await go(page, '/settings/backup')
  const restore = page.locator('input[type=file][accept*=json]'); await restore.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await expect(page.getByRole('alert')).toBeVisible()
  await restore.setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: file }); await dialog(page).getByRole('button', { name: 'Restore', exact: false }).last().click(); await expect(page.getByText('Everything has been restored')).toBeVisible()
  await go(page, '/vision'); await page.getByRole('button', { name: /Spring 2027/ }).click(); await expect(page.locator('[data-board] img')).toBeVisible(); const b = (await rows(page, 'books'))[0]; await go(page, '/read/' + b.id); await expect(page.locator('footer')).toContainText('of 5')
})
test('deleting one part leaves the rest', async ({ page }) => {
  await open(page, '/wellness/walking'); await btn(page, '+ 10 min').click(); await go(page, '/finances'); await btn(page, 'Expense').first().click(); await dialog(page).getByLabel(/^Amount/).fill('5'); await btn(page, 'Save').click()
  await go(page, '/settings/backup'); await btn(page, 'Delete Finances').click(); await btn(page, 'Delete').last().click(); await expect.poll(async () => (await rows(page, 'tx')).length).toBe(0); expect(await rows(page, 'walks')).toHaveLength(1)
})
test('passcode guards the whole journal', async ({ page }) => {
  await open(page, '/settings/privacy'); await btn(page, 'The whole journal').click(); await page.getByLabel('Passcode', { exact: true }).fill('2468'); await page.getByLabel('Once more').fill('2468'); await btn(page, 'Set passcode').click(); await expect(page.getByText('protects the whole journal')).toBeVisible(); expect(await page.evaluate(() => localStorage.getItem('burgundy-journal:settings'))).not.toContain('2468')
  await page.evaluate(() => sessionStorage.clear()); await page.reload(); const p = page.locator('input[type=password]'); await expect(p).toBeVisible(); await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0); await p.fill('1111'); await page.keyboard.press('Enter'); await expect(page.getByRole('alert')).toContainText('does not match'); await p.fill('2468'); await page.keyboard.press('Enter'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Settings')
})
test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' })
  test('opens without a connection after the first visit', async ({ page, context }) => {
    await open(page); await page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async k => (await (await caches.open(k)).keys()).length))).reduce((a, b) => a + b, 0)), { timeout: 20000 }).toBeGreaterThan(10); await page.reload(); await page.waitForTimeout(500)
    await context.setOffline(true); await page.reload(); await expect(page.getByRole('region', { name: 'Three priorities' })).toBeVisible(); for (const p of ['/vision', '/finances', '/spiritual', '/wellness/workout/library']) { await go(page, p); await expect(page.locator('main h1').first()).toBeVisible(); await expect(page.getByText('This page could not be opened')).toHaveCount(0) }
    await go(page, '/cinema/search'); await page.getByLabel('Film title').fill('Amelie'); await btn(page, 'Search').last().click(); await expect(page.getByRole('alert')).toContainText('You are offline')
  })
})

test('vision board: by touch, the first tap selects and the next drag moves', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch screens only')
  await newBoard(page); await btn(page, 'Words').click(); await page.locator('[data-board]').tap({ position: { x: 8, y: 8 } }); await expect(page.locator('[data-resize]')).toHaveCount(0)
  const w = item(page, /Your words/), c = await page.context().newCDPSession(page), x0 = (await rows(page, 'vitems'))[0].x
  const swipe = async () => { const r = (await w.boundingBox())!, x = r.x + r.width / 2, y = r.y + r.height / 2; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (const d of [10, 25, 45]) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + d, y: y + d / 2 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
  await w.tap(); await expect(page.locator('[data-resize]')).toHaveCount(1); expect((await rows(page, 'vitems'))[0].x).toBe(x0)
  await swipe(); await expect.poll(async () => (await rows(page, 'vitems'))[0].x).toBeGreaterThan(x0 + 20)
})
