// Share only across a client-side navigation in this tab. No image in the
// URL, browser storage or server logs. Never reuse an abandoned selection.
let staged: { id: string; file: File; expires: number } | null = null

export function stageFoodPhoto(file: File): string {
  const id = crypto.randomUUID()
  staged = { id, file, expires: Date.now() + 60_000 }
  setTimeout(() => { if (staged?.id === id) staged = null }, 60_000)
  return id
}

export function takeFoodPhoto(id: string | null): File | null {
  if (!staged || staged.id !== id) return null
  const { file, expires } = staged
  staged = null
  return Date.now() < expires ? file : null
}
