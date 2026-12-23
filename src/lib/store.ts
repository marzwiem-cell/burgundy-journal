import { useMemo, useSyncExternalStore } from 'react'
import { openDB, type IDBPDatabase } from 'idb'
import { setZone } from './time'

/**
 * Persistence. Structured records and files live in IndexedDB; light settings
 * live in localStorage. Records are mirrored in memory so screens render
 * synchronously, and every write goes straight through to disk.
 */
export interface Rec { id: string; [k: string]: any }
export interface StoredFile { id: string; blob: Blob; name: string; type: string; created: number }

let db: IDBPDatabase
const mem = new Map<string, Rec[]>()
const EMPTY: Rec[] = []
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
const channel = 'BroadcastChannel' in globalThis ? new BroadcastChannel('burgundy-journal') : null

let onError: (m: string) => void = () => {}
export const setErrorHandler = (f: (m: string) => void) => { onError = f }
const guard = <T,>(p: Promise<T>) => p.then(v => { channel?.postMessage('changed'); return v }, e => {
  onError(e?.name === 'QuotaExceededError'
    ? 'This browser has run out of storage. Remove a large book or some photos, then try again.'
    : 'That change could not be saved. Your browser may be blocking storage, for example in a private window.')
  throw e
})

async function loadAll() {
  mem.clear()
  for (const r of await db.getAll('records')) {
    const list = mem.get(r.c) ?? []
    list.push(r.v); mem.set(r.c, list)
  }
}
export async function initStore() {
  db = await openDB('burgundy-journal', 1, {
    upgrade(d) {
      d.createObjectStore('records', { keyPath: 'k' })
      d.createObjectStore('files', { keyPath: 'id' })
    },
  })
  await loadAll()
  setTimeout(() => void sweepFiles().catch(() => {}), 15000)
  channel?.addEventListener('message', async () => { await loadAll(); settings = readSettings(); emit() })
  navigator.storage?.persist?.().catch(() => {})
}

export const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
export const all = <T extends Rec = Rec>(c: string) => (mem.get(c) ?? EMPTY) as T[]
export const get = <T extends Rec = Rec>(c: string, id: string) => all<T>(c).find(r => r.id === id)

export function put<T extends Rec = Rec>(c: string, rec: Partial<T> & { id?: string }): T {
  const v = { ...rec, id: rec.id ?? uid() } as T
  const list = all(c)
  const i = list.findIndex(r => r.id === v.id)
  mem.set(c, i < 0 ? [...list, v] : list.map((r, j) => (j === i ? v : r)))
  emit()
  void guard(db.put('records', { k: `${c}:${v.id}`, c, v })).catch(() => {})
  return v
}
export const patch = (c: string, id: string, p: Record<string, any>) => put(c, { ...get(c, id), ...p, id })
export function del(c: string, id: string) {
  mem.set(c, all(c).filter(r => r.id !== id))
  emit()
  void guard(db.delete('records', `${c}:${id}`)).catch(() => {})
}
export async function clearCollections(cs: string[]) {
  const tx = db.transaction('records', 'readwrite')
  for (const c of cs) { for (const r of all(c)) void tx.store.delete(`${c}:${r.id}`); mem.delete(c) }
  await guard(tx.done); emit()
}

export function useColl<T extends Rec = Rec>(c: string): T[] { return useSyncExternalStore(sub, () => all<T>(c)) }
export const useRec = <T extends Rec = Rec>(c: string, id?: string) => useSyncExternalStore(sub, () => (id ? get<T>(c, id) : undefined))
export const useSorted = <T extends Rec = Rec>(c: string, key: string, desc = false) => {
  const l = useColl<T>(c)
  return useMemo(() => [...l].sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? '')) * (desc ? -1 : 1)), [l, key, desc])
}

/* ---------- files ---------- */
export async function putFile(blob: Blob, name = 'photo'): Promise<string> {
  const f: StoredFile = { id: uid(), blob, name, type: blob.type, created: Date.now() }
  await guard(db.put('files', f))
  return f.id
}
export const getFile = (id: string): Promise<StoredFile | undefined> => db.get('files', id)
export const delFile = (id?: string) => { if (id) void guard(db.delete('files', id)).catch(() => {}) }

/** Deletes files no record points to any more, sparing anything added in the last day. */
export async function sweepFiles(minAge = 864e5) {
  const used = JSON.stringify([settings, ...mem.values()])
  let n = 0
  for (const id of (await db.getAllKeys('files')) as string[]) if (!used.includes(id)) { const f = await getFile(id); if (f && Date.now() - f.created >= minAge) { await db.delete('files', id); n++ } }
  return n
}
/** Photos are resized before saving, so a phone full of memories still fits. */
export async function putPhoto(file: Blob, max = 1600): Promise<string> {
  let bmp: ImageBitmap
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }) }
  catch { throw new Error('This file could not be read as a photo. Please choose a JPG, PNG or WebP image.') }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const cv = document.createElement('canvas')
  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k)
  cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height)
  bmp.close()
  const png = file.type === 'image/png' && file.size < 1.5e6
  const blob = await new Promise<Blob>((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('This photo could not be saved.'))), png ? 'image/png' : 'image/jpeg', 0.86))
  return putFile(blob, (file as File).name ?? 'photo')
}

/* ---------- settings ---------- */
export const DEFAULTS = {
  edition: 2, onboarded: false, sample: false, name: '', photo: '', tz: 'auto', theme: 'ivory', cover: 'roses', mascot: true, motion: 'full', kind: true,
  sound: { kind: 'auto', vol: 0.5, mins: 30 },
  heightCm: '', weightKg: '', profession: '',
  shiftStart: '19:00', shiftEnd: '07:00', nightsPerWeek: 3,
  wakeFree: '10:00', wakeWork: '11:00', wakeAfterNight: '15:00', sleepHours: 8,
  water: { goal: 2000, cups: [200, 330, 500], vessel: 'vase', remind: false, every: 120 },
  walk: { work: 15, recovery: 10, free: 30, week: 120, step: 65, level: 'new' },
  fit: { perWeek: 3, level: 1, prefer: 'home', minSleep: 6, avoid: '' },
  skin: { type: '', concerns: '', notes: '' },
  cycle: { on: true, length: 28, period: 5, discreet: false, onHome: false, mode: 'auto' },
  spirit: { on: true, prayers: true, remind: false, pause: false, lat: '', lng: '', method: 'MuslimWorldLeague', madhab: 'shafi', adjust: {} as Record<string, number>, vibrate: true, qPages: 2, qPage: 1, qSize: 28, morning: ['kursi', 'bika', 'sayyid', 'bismillah', 'subhan'], evening: ['quls', 'bika', 'sayyid', 'bismillah', 'kalimat'] },
  currency: 'TND', budget: 0, expenseCats: ['Home', 'Groceries', 'Transport', 'Health', 'Beauty & care', 'Clothing', 'Books & cinema', 'Going out', 'Family & gifts', 'Subscriptions', 'Other'], payMethods: ['Cash', 'Card', 'Transfer'],
  movieDay: 2, movieTime: '20:30', tmdbKey: '',
  reader: { size: 19, margin: 8, theme: 'sepia', face: 'read' },
  modules: { pet: false, work: false, wellness: true, vision: true, cinema: true, library: true, finance: true, dates: true, memories: true, review: true, habits: true, wishes: true, groceries: true },
  widgets: ['priorities', 'overview', 'habits', 'water', 'movement', 'reflection', 'sections'], hiddenWidgets: [] as string[],
  templates: null as any, lock: null as null | { salt: string; hash: string; scope: 'all' | 'cycle' }, notify: false,
  pendingSleep: '', lastBackup: '',
}
export type Settings = typeof DEFAULTS
const KEY = 'burgundy-journal:settings'
const isObj = (x: any) => x && typeof x === 'object' && !Array.isArray(x)
const merge = (a: any, b: any): any => { const o = { ...a }; for (const k in b) o[k] = isObj(a?.[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o }
function readSettings(): Settings {
  let s = DEFAULTS
  try {
    const was = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    s = merge(DEFAULTS, was)
    // Journals from the first edition meet the new vase and the habits card in their proper places.
    if (localStorage.getItem(KEY) && !was.edition) { if (s.water.vessel === 'carafe') s = { ...s, water: { ...s.water, vessel: 'vase' } }; if (!s.widgets.includes('habits')) { const w = [...s.widgets]; w.splice(2, 0, 'habits'); s = { ...s, widgets: w } } }
  } catch { /* unreadable settings fall back to defaults */ }
  setZone(s.tz)
  return s
}
let settings = readSettings()
export const getSettings = () => settings
type Deep<T> = { [K in keyof T]?: T[K] extends any[] ? T[K] : T[K] extends object ? Deep<T[K]> : T[K] }
export function setSettings(p: Deep<Settings>) {
  settings = merge(settings, p)
  setZone(settings.tz)
  try { localStorage.setItem(KEY, JSON.stringify(settings)); channel?.postMessage('changed') }
  catch { onError('Settings could not be saved in this browser.') }
  emit()
}
export const useSettings = () => useSyncExternalStore(sub, () => settings)

/* ---------- backup ---------- */
const b64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] ?? ''); r.onerror = () => no(r.error); r.readAsDataURL(b) })
export async function exportBackup(withFiles: boolean): Promise<Blob> {
  const records = (await db.getAll('records')).map(r => ({ c: r.c, v: r.v }))
  const { tmdbKey: _k, lock: _l, ...safe } = settings
  const head = JSON.stringify({ app: 'burgundy-journal', version: 1, exported: new Date().toISOString(), settings: safe, records })
  const parts: string[] = [head.slice(0, -1), ',"files":[']
  if (withFiles) {
    const keys = await db.getAllKeys('files')
    for (let i = 0; i < keys.length; i++) {
      const f: StoredFile = await db.get('files', keys[i])
      parts.push((i ? ',' : '') + JSON.stringify({ id: f.id, name: f.name, type: f.type, created: f.created, data: await b64(f.blob) }))
    }
  }
  parts.push(']}')
  return new Blob(parts, { type: 'application/json' })
}
export async function readBackup(file: Blob) {
  let d: any
  try { d = JSON.parse(await file.text()) } catch { throw new Error('This file is not a readable backup. Choose a .json file saved from this journal.') }
  if (d?.app !== 'burgundy-journal' || !Array.isArray(d.records) || !d.records.every((r: any) => typeof r?.c === 'string' && r?.v?.id)) throw new Error('This file is not a Burgundy Journal backup.')
  return d as { exported: string; settings: Settings; records: { c: string; v: Rec }[]; files: any[] }
}
export async function restoreBackup(d: Awaited<ReturnType<typeof readBackup>>) {
  // Decode everything before touching the database, so a damaged file changes nothing.
  const files: StoredFile[] = (d.files ?? []).map(f => ({ id: f.id, name: f.name, type: f.type, created: f.created, blob: new Blob([Uint8Array.from(atob(f.data), c => c.charCodeAt(0))], { type: f.type }) }))
  const tx = db.transaction(['records', 'files'], 'readwrite')
  void tx.objectStore('records').clear()
  if (files.length) void tx.objectStore('files').clear()
  for (const r of d.records) void tx.objectStore('records').put({ k: `${r.c}:${r.v.id}`, c: r.c, v: r.v })
  for (const f of files) void tx.objectStore('files').put(f)
  await guard(tx.done)
  await loadAll()
  setSettings({ ...DEFAULTS, ...d.settings, tmdbKey: settings.tmdbKey, lock: settings.lock } as any)
}
export async function resetEverything() {
  const tx = db.transaction(['records', 'files'], 'readwrite')
  void tx.objectStore('records').clear(); void tx.objectStore('files').clear()
  await tx.done
  for (const k of Object.keys(localStorage)) if (k.startsWith('burgundy-journal')) localStorage.removeItem(k)
  mem.clear(); settings = DEFAULTS; setZone(); channel?.postMessage('changed'); emit()
}
export async function storageUse() {
  const e = await navigator.storage?.estimate?.().catch(() => undefined)
  return { used: e?.usage ?? 0, quota: e?.quota ?? 0, kept: (await navigator.storage?.persisted?.().catch(() => false)) ?? false }
}
export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 3e4)
}
