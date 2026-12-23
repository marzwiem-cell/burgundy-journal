import { getJson, grab, plain } from './net'
import { putPhoto } from './store'

export interface Found { id: string; thumb: string; full: string; title: string; by: string; license: string; page: string }
/** Freely licensed photographs from Wikimedia Commons. No key is needed. */
export async function searchImages(q: string, offset = 0): Promise<{ list: Found[]; next?: number }> {
  const p = new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '24', gsroffset: String(offset), gsrsearch: `${q} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: '500', iiextmetadatafilter: 'Artist|LicenseShortName' })
  const d = await getJson(`https://commons.wikimedia.org/w/api.php?${p}`)
  const list = Object.values<any>(d.query?.pages ?? {}).sort((a, b) => a.index - b.index).flatMap(x => { const i = x.imageinfo?.[0]; if (!i?.thumburl || !/jpe?g|png|webp/.test(i.mime)) return []; return [{ id: String(x.pageid), thumb: i.thumburl, full: i.thumburl.replace(/\/500px-/, '/960px-'), title: x.title.replace(/^File:|\.\w+$/g, ''), by: plain(i.extmetadata?.Artist?.value).slice(0, 80) || 'Unknown author', license: i.extmetadata?.LicenseShortName?.value ?? 'See source', page: i.descriptionurl }] })
  return { list, next: d.continue?.gsroffset }
}
/** Copies a found picture into the journal, so it stays available offline and in exports. */
export async function keepImage(f: Found): Promise<string> {
  let r: Response
  try { r = await grab(f.full) } catch { r = await grab(f.thumb) }
  return putPhoto(await r.blob())
}
