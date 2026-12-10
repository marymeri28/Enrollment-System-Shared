export const capitalizeWords = (v: string) =>
  v.replace(/(^|[\s'-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase())

export const cleanName = (v: string) =>
  v.replace(/[^\p{L}\s'.-]/gu, '')
    .replace(/^\s+/, '')
    .replace(/\s{2,}/g, ' ')

export const cleanSuffix = (v: string) => {
  const t = v.replace(/[^a-zA-Z.\s]/g, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ')
  return /^[ivxlc]+\.?$/i.test(t.trim()) ? t.toUpperCase() : t
}

export const cleanEmail = (v: string) => {
  const s = v.replace(/[^a-zA-Z0-9@._+-]/g, '').toLowerCase()
  const at = s.indexOf('@')
  return at === -1 ? s : s.slice(0, at + 1) + s.slice(at + 1).replace(/@/g, '')
}

export const cleanContact = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 11)].filter(Boolean).join('-')
}

export const cleanDigits = (max: number) => (v: string) => v.replace(/\D/g, '').slice(0, max)

// Cleans what's in the input box and keeps the cursor in place.
// Returns the cleaned value so the page can save it.
export function cleanInputEvent(
  e: Event,
  clean: (v: string) => string,
  format?: (v: string) => string
): string {
  const el = e.target as HTMLInputElement
  const raw = el.value
  let cleaned = clean(raw)
  if (format) cleaned = format(cleaned)

  if (raw !== cleaned) {
    const caret = el.selectionStart
    el.value = cleaned
    try {
      if (caret !== null) {
        const pos = Math.max(0, caret - (raw.length - cleaned.length))
        el.setSelectionRange(pos, pos)
      }
    } catch { }
  }
  return cleaned
}

export const cleanFullName = (v:string) => {

}