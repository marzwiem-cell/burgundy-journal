import { expect, type Page } from '@playwright/test'
import JSZip from 'jszip'

/** Opens the journal past the welcome pages, at a fixed local time if given. */
export async function open(page: Page, path = '/', o: { now?: string; settings?: object } = {}) {
  if (o.now) await page.clock.setFixedTime(new Date(o.now + ':00+01:00'))
  await page.addInitScript(s => { if (!localStorage.getItem('burgundy-journal:settings')) localStorage.setItem('burgundy-journal:settings', s) }, JSON.stringify({ onboarded: true, name: 'Lina', ...o.settings }))
  await page.goto('./#' + path)
  await expect(page.locator('h1').first()).toBeVisible()
}
export const go = async (page: Page, path: string) => { await page.evaluate(p => { location.hash = p }, path); await page.waitForTimeout(150) }
export const btn = (page: Page, name: string | RegExp, exact = true) => page.getByRole('button', { name, exact })
export const dialog = (page: Page) => page.getByRole('dialog').last()
export const rows = (page: Page, c: string) => page.evaluate(c => new Promise<any[]>(ok => { const r = indexedDB.open('burgundy-journal'); r.onsuccess = () => { const q = r.result.transaction('records').objectStore('records').getAll(); q.onsuccess = () => { ok(q.result.filter(x => x.c === c).map(x => x.v)); r.result.close() } } }), c)
export const png = Buffer.from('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', 'base64')

/** A small, valid EPUB with a table of contents and enough text to turn pages. */
export async function epub(): Promise<Buffer> {
  const z = new JSZip(), ch = (n: number) => `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Chapter ${n}</title></head><body><h1>Chapter ${n}</h1>${Array.from({ length: 40 }, (_, i) => `<p id="p${i}">Paragraph ${i + 1} of chapter ${n}. The garden was quiet that evening, and the lamps along the path came on one after another while she read.</p>`).join('')}</body></html>`
  z.file('mimetype', 'application/epub+zip', { compression: 'STORE' })
  z.file('META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
  z.file('OEBPS/content.opf', '<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">test-garden</dc:identifier><dc:title>The Quiet Garden</dc:title><dc:creator>A. Tester</dc:creator><dc:language>en</dc:language></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="c1" href="c1.xhtml" media-type="application/xhtml+xml"/><item id="c2" href="c2.xhtml" media-type="application/xhtml+xml"/><item id="c3" href="c3.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/><itemref idref="c2"/><itemref idref="c3"/></spine></package>')
  z.file('OEBPS/nav.xhtml', '<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><ol><li><a href="c1.xhtml">The Gate</a></li><li><a href="c2.xhtml">The Lamps</a></li><li><a href="c3.xhtml">The Pond</a></li></ol></nav></body></html>')
  for (const n of [1, 2, 3]) z.file(`OEBPS/c${n}.xhtml`, ch(n))
  return z.generateAsync({ type: 'nodebuffer' })
}
/** A five-page PDF with real text, written by hand so no other tool is needed. */
export function pdf(pages = 5): Buffer {
  const obj: string[] = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${Array.from({ length: pages }, (_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${pages} >>`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
  for (let i = 0; i < pages; i++) { const s = `BT /F1 24 Tf 60 700 Td (Page number ${i + 1}) Tj 0 -40 Td (A sentence worth keeping on page ${i + 1}.) Tj ET`; obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`) }
  obj.push('<< /Title (Test Novel) /Author (B. Tester) >>')
  let out = '%PDF-1.4\n'; const at: number[] = []
  obj.forEach((o, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const x = out.length
  out += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${at.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info ${obj.length} 0 R >>\nstartxref\n${x}\n%%EOF`
  return Buffer.from(out, 'latin1')
}
