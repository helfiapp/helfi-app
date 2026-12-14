// Keep the current list visible until the account accepts the new one.
export async function saveFoodFavorites(favorites: unknown[]): Promise<boolean> {
  try {
    const response = await fetch('/api/user-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorites }),
    })
    return response.ok
  } catch {
    return false
  }
}
