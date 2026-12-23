import { useState } from 'react'
import { Heart, ImagePlus, Plus } from 'lucide-react'
import { useToday } from '../lib/day'
import { money, sum } from '../lib/money'
import { del, delFile, put, putPhoto, useColl, useSettings, type Rec } from '../lib/store'
import { fmt } from '../lib/time'
import type { IconName } from '../data/icons'
import { Ico } from '../ui/art'
import { burst } from '../ui/alive'
import { Button, Check, Chips, cx, Empty, ExtLink, IconBtn, PageHead, Photo, RecForm, useUI, type F } from '../ui/kit'

interface Wish extends Rec { name: string; photo?: string; link?: string; price?: number; cat?: string; note?: string; fav?: boolean; got?: string; at: string }
const CATS: [string, IconName][] = [['Beauty', 'serum'], ['Clothes', 'wishlist'], ['Jewellery', 'rings'], ['Books', 'library'], ['Home', 'home'], ['Other', 'heart']]
const FF: F[] = [{ k: 'name', label: 'What is it?', req: true }, { k: 'photo', label: 'Picture', t: 'photo' }, { k: 'price', label: 'Price', t: 'number', half: true, min: 0 }, { k: 'link', label: 'Link', t: 'url', half: true, ph: 'https://' }, { k: 'cat', label: 'Category', t: 'chips', opts: CATS.map(c => c[0]) }, { k: 'note', label: 'Size, colour, why you love it', t: 'area' }]
const safe = (u?: string) => { try { const x = new URL(u ?? ''); return /^https?:$/.test(x.protocol) ? x : undefined } catch { return undefined } }

export default function Wishes() {
  const s = useSettings(), { day } = useToday(), { toast } = useUI(), all = useColl<Wish>('wishes'), [side, setSide] = useState('want'), [c, setC] = useState(''), [f, set] = useState<Partial<Wish> | null>(null), [busy, setBusy] = useState(false)
  const cats = CATS.map(x => x[0]).filter(k => all.some(w => w.cat === k)), l = all.filter(w => !!w.got === (side === 'got') && (!c || w.cat === c)).sort((a, b) => +!!b.fav - +!!a.fav || b.at.localeCompare(a.at)), total = sum(l.map(w => w.price))
  const pictures = async (fs: File[]) => { setBusy(true); let n = 0; for (const x of fs) try { put<Wish>('wishes', { name: '', photo: await putPhoto(x), at: new Date().toISOString() }); n++ } catch (e: any) { toast(e.message) } setBusy(false); if (n) toast(n === 1 ? 'Saved. Open it to add a name or a price.' : `${n} pictures saved.`) }
  return <><PageHead title="Wishlist" sub="Everything that caught your eye. A picture alone is enough to begin.">
      <label className="btn btn-primary focus-within:outline-2 focus-within:outline-gold"><ImagePlus size={17} strokeWidth={1.6} />{busy ? 'Saving' : 'Add a picture'}<input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={e => { const x = [...(e.target.files ?? [])]; e.target.value = ''; if (x.length) void pictures(x) }} /></label>
      <Button v="quiet" onClick={() => set({ cat: c })}><Plus size={16} />Write it</Button></PageHead>
    {all.length > 0 && <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><Chips label="Show" value={side} onChange={v => v && setSide(v)} options={[['want', 'I want'], ['got', 'Bought']]} />{cats.length > 1 && <Chips label="Category" value={c} onChange={setC} options={cats} />}</div>}
    {l.length ? <><ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{l.map(w => { const u = safe(w.link), name = w.name || 'A picture I liked'
      return <li key={w.id} className="leaf relative flex flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1"><button type="button" onClick={() => set(w)} aria-label={`Open ${name}`} className="block text-left">{w.photo ? <Photo id={w.photo} alt="" className="aspect-[4/5] w-full" /> : <span className="grid aspect-[4/5] w-full place-items-center" style={{ background: 'linear-gradient(160deg, var(--blush), var(--beige))' }}><Ico n={CATS.find(k => k[0] === w.cat)?.[1] ?? 'heart'} size={56} sw={.8} className="text-wine" /></span>}
          {(w.name || w.price) && <span className="block px-3.5 pt-3">{w.name && <span className="font-display block text-[1.12rem] leading-tight" dir="auto">{w.name}</span>}{w.price ? <span className="muted small">{money(w.price)}</span> : null}</span>}</button>
        <IconBtn label={`A favourite: ${name}`} aria-pressed={!!w.fav} onClick={e => { if (!w.fav) burst(e.currentTarget); put('wishes', { ...w, fav: !w.fav }) }} className="!absolute top-2 right-2 !bg-leaf/85"><Heart size={18} strokeWidth={1.5} color="var(--wine)" fill={w.fav ? 'var(--wine)' : 'none'} /></IconBtn>
        <div className="mt-auto flex flex-wrap items-center gap-2 px-3.5 py-3"><Check checked={!!w.got} label={`Bought: ${name}`} onChange={v => { put('wishes', { ...w, got: v ? day : '' }); toast(v ? 'It is yours. Enjoy it.' : 'Back on your list.', () => put('wishes', w)) }} /><span className={cx('small muted')}>{w.got ? `Bought ${fmt(w.got, 'short')}` : 'I bought it'}</span>{u && <ExtLink href={u.href} className="link small ml-auto">Shop</ExtLink>}</div></li> })}</ul>
      {total > 0 && <p className="muted mt-5">{money(total, s.currency)} in all{l.some(w => !w.price) ? ', counting the ones with a price' : ''}.</p>}</>
      : <Empty title={side === 'got' ? 'Nothing bought yet' : 'What are you dreaming of?'} pose="peek">{side === 'got' ? 'Things you mark as bought will rest here.' : 'Save a screenshot, a photo from a shop, or just a few words. There is no hurry to buy anything.'}</Empty>}
    {f && <RecForm title={f.id ? 'Edit wish' : 'A new wish'} fields={f.id && !f.name ? FF.map(x => (x.k === 'name' ? { ...x, req: false } : x)) : FF} value={f} onClose={() => set(null)} onDelete={f.id ? () => { del('wishes', f.id!); delFile(f.photo) } : undefined} check={v => (v.link && !safe(v.link) ? 'The link should begin with https://' : undefined)} onSave={v => { put('wishes', { at: new Date().toISOString(), ...v, price: +v.price > 0 ? +v.price : undefined }); toast('Kept on your list.') }} />}</>
}
