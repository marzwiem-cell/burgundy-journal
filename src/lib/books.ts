import { all, del, delFile, getFile, type Rec } from './store'
import { getJson } from './net'

export type Shelf = 'want' | 'reading' | 'finished' | 'paused'
export interface Book extends Rec { title: string; authors?: string; year?: string; cover?: string; photo?: string; pages?: number; desc?: string; subjects?: string[]; isbn?: string; src?: string; url?: string; ext?: string; status: Shelf; fav?: boolean; shelves?: string[]; started?: string; finished?: string; page?: number; pct?: number; rating?: number; notes?: string; file?: string; kind?: 'pdf' | 'epub'; pos?: string; added?: string; read?: string }
export interface Mark extends Rec { book: string; kind: 'bookmark' | 'highlight' | 'quote'; loc?: string; where?: string; text?: string; note?: string; color?: string; at: string; rects?: number[][] }
export interface Session extends Rec { book: string; date: string; min: number; pages?: number; auto?: boolean }
export type BookHit = Omit<Book, 'id' | 'status'> & { ext: string }

async function openLibrary(q: string): Promise<BookHit[]> {
  const d = await getJson(`https://openlibrary.org/search.json?${new URLSearchParams({ q, limit: '20', fields: 'key,title,author_name,first_publish_year,number_of_pages_median,cover_i,isbn,subject' })}`, undefined, 20000)
  return (d.docs as any[]).map(b => ({ ext: 'ol:' + b.key, title: b.title, authors: b.author_name?.slice(0, 3).join(', '), year: b.first_publish_year && String(b.first_publish_year), pages: b.number_of_pages_median, cover: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : undefined, isbn: b.isbn?.[0], subjects: b.subject?.slice(0, 4), src: 'Open Library', url: `https://openlibrary.org${b.key}` }))
}
async function google(q: string): Promise<BookHit[]> {
  const d = await getJson(`https://www.googleapis.com/books/v1/volumes?${new URLSearchParams({ q, maxResults: '20', printType: 'books' })}`)
  return (d.items ?? []).map((x: any) => { const v = x.volumeInfo; return { ext: 'gb:' + x.id, title: v.title, authors: v.authors?.join(', '), year: v.publishedDate?.slice(0, 4), pages: v.pageCount || undefined, cover: v.imageLinks?.thumbnail?.replace('http:', 'https:'), desc: v.description, isbn: v.industryIdentifiers?.[0]?.identifier, subjects: v.categories, src: 'Google Books', url: v.infoLink?.replace('http:', 'https:') } as BookHit })
}
/** Open Library first; Google Books only if that cannot be reached. */
export async function searchBooks(q: string): Promise<BookHit[]> {
  try { return await openLibrary(q) } catch (e) { if (!navigator.onLine) throw e; try { return await google(q) } catch { throw e } }
}
export async function bookDesc(b: { ext?: string }): Promise<string | undefined> {
  if (!b.ext?.startsWith('ol:')) return
  const d = await getJson(`https://openlibrary.org${b.ext.slice(3)}.json`), t = typeof d.description === 'string' ? d.description : d.description?.value
  return t?.split(/\n\s*-{3,}|\(\[source\]/)[0].trim().slice(0, 1500)
}
export const progress = (b: Book) => (b.status === 'finished' ? 100 : b.pct !== undefined ? b.pct : b.page && b.pages ? Math.min(100, Math.round((b.page / b.pages) * 100)) : 0)
export function removeBook(b: Book) {
  for (const c of ['marks', 'reads']) for (const m of all(c)) if (m.book === b.id) del(c, m.id)
  del('locs', b.id); del('books', b.id); delFile(b.file); delFile(b.photo)
}

/** Reads title, author, cover and length out of a PDF or EPUB, whatever it is called. */
export async function inspectFile(f: File): Promise<{ kind: 'pdf' | 'epub'; title?: string; authors?: string; pages?: number; cover?: Blob }> {
  const head = new Uint8Array(await f.slice(0, 1024).arrayBuffer()), sig = String.fromCharCode(...head)
  if (sig.includes('%PDF-')) {
    const { openPdf } = await import('./pdf'), { doc, close } = await openPdf(await f.arrayBuffer()).catch((e: any) => { throw new Error(e?.name === 'PasswordException' ? 'This PDF is protected with a password, so it cannot be opened here.' : 'This PDF seems to be damaged and could not be opened.') })
    try {
      const m: any = (await doc.getMetadata().catch(() => null))?.info, page = await doc.getPage(1), v0 = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: 420 / v0.width }), cv = document.createElement('canvas')
      cv.width = v.width; cv.height = v.height
      await page.render({ canvas: cv, viewport: v }).promise
      return { kind: 'pdf', title: m?.Title?.trim() || undefined, authors: m?.Author?.trim() || undefined, pages: doc.numPages, cover: await new Promise(r => cv.toBlob(b => r(b ?? undefined), 'image/jpeg', 0.85)) }
    } finally { close() }
  }
  if (sig.startsWith('PK')) {
    const { default: ePub } = await import('epubjs'), b = ePub(await f.arrayBuffer() as any)
    try {
      const wait = <T,>(p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error()), 20000))])
      await wait(b.opened)
      const m = await b.loaded.metadata, u = await wait(b.coverUrl()).catch(() => null), cover = u ? await fetch(u).then(r => r.blob()).catch(() => undefined) : undefined
      await wait(b.ready).catch(() => {}) // closing it while it is still loading would leave errors behind
      return { kind: 'epub', title: m.title || undefined, authors: m.creator || undefined, cover: cover?.type.startsWith('image/') || cover?.size ? cover : undefined }
    } catch { throw new Error('This file could not be opened as a book. It may be damaged, or protected by the shop it came from.') } finally { try { b.destroy() } catch { /* already closed */ } }
  }
  throw new Error('Only PDF and EPUB files can be opened in the reading room.')
}
export const bookFile = async (b: Book) => { const f = b.file ? await getFile(b.file) : undefined; if (!f) throw new Error('The file for this book is not on this device. A backup without files keeps the shelf but not the books themselves, so please add the file again.'); return f.blob.arrayBuffer() }
