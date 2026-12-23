import { useState, type ReactNode } from 'react'
import { useSettings } from '../lib/store'
import { Button, Input } from './kit'
import { Peke } from './Peke'

/** A local passcode. It keeps casual eyes out; it does not encrypt the data. */
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
export async function hashPin(pin: string, salt: string) {
  if (!crypto.subtle) throw new Error('The lock needs a secure (https) address.')
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, k, 256))
}
let open = false
export const markOpen = () => { open = true }
export function LockGate({ scope, children }: { scope: 'all' | 'cycle'; children: ReactNode }) {
  const { lock } = useSettings(), [ok, setOk] = useState(open), [pin, set] = useState(''), [err, setErr] = useState('')
  if (!lock || lock.scope !== scope || ok || open) return <>{children}</>
  return (
    <main className="grid min-h-[70dvh] place-items-center p-6">
      <form className="w-full max-w-xs text-center" onSubmit={async e => { e.preventDefault(); if ((await hashPin(pin, lock.salt)) === lock.hash) { open = true; setOk(true) } else { setErr('That passcode does not match. Try again.'); set('') } }}>
        <Peke pose="peek" className="mx-auto h-16 w-auto" /><h1 className="mt-5 !text-3xl">This page is private</h1>
        <Input type="password" inputMode="numeric" autoComplete="off" autoFocus aria-label="Passcode" className="mt-6 text-center text-xl tracking-[0.4em]" value={pin} onText={x => { set(x); setErr('') }} />
        {err && <p role="alert" className="mt-3 text-wine">{err}</p>}
        <Button type="submit" className="mt-5 w-full" disabled={!pin}>Open</Button>
      </form>
    </main>
  )
}
