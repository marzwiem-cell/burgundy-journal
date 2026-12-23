/** Fetch with a time limit and messages a person can act on. */
export async function getJson<T = any>(url: string, init?: RequestInit, ms = 15000): Promise<T> {
  const r = await grab(url, init, ms)
  return r.json()
}
export async function grab(url: string, init?: RequestInit, ms = 30000): Promise<Response> {
  if (!navigator.onLine) throw new Error('You are offline. Searching needs an internet connection; everything you have saved still works.')
  let r: Response
  try { r = await fetch(url, { ...init, signal: AbortSignal.timeout(ms) }) }
  catch (e: any) { throw new Error(e?.name === 'TimeoutError' ? 'This is taking too long. Please try again in a moment.' : 'The online catalogue could not be reached. Please try again in a moment.') }
  if (r.status === 401) throw new Error('The service did not accept the key.')
  if (r.status === 429) throw new Error('The online catalogue is busy. Please wait a minute and try again.')
  if (!r.ok) throw new Error('The online catalogue answered with an error. Please try again later.')
  return r
}
export const plain = (html = '') => new DOMParser().parseFromString(html, 'text/html').body.textContent?.replace(/\s+/g, ' ').trim() ?? ''
