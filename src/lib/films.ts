import { getSettings, type Rec } from './store'
import { getJson } from './net'

export interface Film extends Rec { title: string; year?: string; poster?: string; photo?: string; genres?: string[]; plot?: string; runtime?: number; score?: string; scoreBy?: string; lang?: string; status: 'watchlist' | 'scheduled' | 'watched'; fav?: boolean; rating?: number; review?: string; watched?: string; mood?: string[]; src?: string; url?: string; ext?: string }
export type Hit = Omit<Film, 'id' | 'status'> & { ext: string }

const langName = (c?: string) => { try { return c ? new Intl.DisplayNames('en', { type: 'language' }).of(c) : undefined } catch { return c } }
const T = 'https://api.themoviedb.org/3'
function tmdb(path: string, p: Record<string, string> = {}) {
  const k = getSettings().tmdbKey.trim(), v4 = k.startsWith('eyJ')
  return getJson(`${T}${path}?${new URLSearchParams({ ...p, ...(v4 ? {} : { api_key: k }) })}`, v4 ? { headers: { Authorization: `Bearer ${k}` } } : undefined)
}
export const checkTmdb = () => tmdb('/configuration')
const tHit = (m: any): Hit => ({ ext: 'tmdb:' + m.id, title: m.title, year: m.release_date?.slice(0, 4) || undefined, poster: m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : undefined, plot: m.overview || undefined, score: m.vote_count ? `${m.vote_average.toFixed(1)} of 10` : undefined, scoreBy: 'TMDB', lang: langName(m.original_language), src: 'TMDB', url: `https://www.themoviedb.org/movie/${m.id}`, genres: m.genres?.map((g: any) => g.name), runtime: m.runtime || undefined })

/** Keyless search: film articles from Wikipedia, with facts from Wikidata. */
async function wiki(q: string): Promise<Hit[]> {
  const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: `${q} film`, gsrlimit: '16', prop: 'pageimages|extracts|description|pageprops|info', inprop: 'url', exintro: '1', explaintext: '1', exsentences: '4', exlimit: '16', piprop: 'thumbnail', pithumbsize: '330', pilicense: 'any', pilimit: '16', ppprop: 'wikibase_item' })
  const d = await getJson(`https://en.wikipedia.org/w/api.php?${p}`)
  const pages = (d.query?.pages ?? []).sort((a: any, b: any) => a.index - b.index).filter((x: any) => /\b(film|movie)\b/i.test(x.description ?? '') && !/\b(series|franchise|soundtrack|character|actor|actress|director|company|studio|festival|genre|award|list)\b/i.test(x.description))
  const ids = pages.map((x: any) => x.pageprops?.wikibase_item).filter(Boolean) as string[]
  let ent: any = {}, names: any = {}
  if (ids.length) try {
    // Facts are a bonus: if this second source is unavailable, the film still appears.
    const W = 'https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*'
    ent = (await getJson(`${W}&props=claims&ids=${ids.join('|')}`)).entities ?? {}
    const need = [...new Set(ids.flatMap(i => ['P136', 'P364'].flatMap(k => (ent[i]?.claims?.[k] ?? []).slice(0, 3).map((c: any) => c.mainsnak?.datavalue?.value?.id))).filter(Boolean))].slice(0, 50)
    if (need.length) names = (await getJson(`${W}&props=labels&languages=en&ids=${need.join('|')}`)).entities ?? {}
  } catch { /* shown without facts */ }
  return pages.map((x: any) => {
    const c = ent[x.pageprops?.wikibase_item]?.claims ?? {}, val = (k: string) => (c[k] ?? []).map((v: any) => v.mainsnak?.datavalue?.value).filter(Boolean), label = (v: any) => names[v.id]?.labels?.en?.value as string | undefined
    const years = val('P577').map((v: any) => v.time.slice(1, 5)).sort(), min = val('P2047')[0]
    return { ext: 'wiki:' + x.pageid, title: x.title.replace(/ \((\d{4} )?.*film\)$/, ''), year: x.description.match(/\b(18|19|20)\d\d\b/)?.[0] ?? years[0], poster: x.thumbnail?.source, plot: x.extract, runtime: min && +min.amount >= 1 && +min.amount < 900 ? Math.round(+min.amount) : undefined, genres: val('P136').slice(0, 3).map(label).filter(Boolean).map((g: string) => g.replace(/ films?$/, '').replace(/^./, m => m.toUpperCase())), lang: val('P364').slice(0, 2).map(label).filter(Boolean).join(', ') || undefined, src: 'Wikipedia', url: x.canonicalurl ?? x.fullurl } as Hit
  })
}
export async function searchFilms(q: string): Promise<Hit[]> {
  if (getSettings().tmdbKey.trim()) return ((await tmdb('/search/movie', { query: q, include_adult: 'false' })).results as any[]).slice(0, 18).map(tHit)
  return wiki(q)
}
/** The search list lacks runtime and genres, so they are fetched when a film is opened. */
export async function filmDetails(h: Hit): Promise<Hit> { return h.ext.startsWith('tmdb:') && getSettings().tmdbKey ? tHit(await tmdb('/movie/' + h.ext.slice(5))) : h }
