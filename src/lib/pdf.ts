import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = worker
export { pdfjs }
const base = new URL('pdf/', document.baseURI).href
export async function openPdf(data: ArrayBuffer) {
  const task = pdfjs.getDocument({ data, cMapUrl: base + 'cmaps/', cMapPacked: true, standardFontDataUrl: base + 'standard_fonts/', wasmUrl: base + 'wasm/', iccUrl: base + 'iccs/' })
  return { doc: await task.promise, close: () => void task.destroy() }
}
