import { authFetch } from './api'

export interface FavoritePlayerDto {
  id: string
  name: string
  country: string
  ranking: number
  circuit: 'ATP' | 'WTA'
  imageUrl: string | null
}

async function errorMessage(response: Response, fallback: string): Promise<string> {
  const body = await response.text()
  if (!body) return `${fallback} (${response.status})`

  try {
    const parsed: unknown = JSON.parse(body)
    if (
      typeof parsed === 'object'
      && parsed !== null
      && 'message' in parsed
      && typeof parsed.message === 'string'
    ) {
      return parsed.message
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }

  return body
}

export async function getFavoriteIds(): Promise<string[]> {
  const response = await authFetch('/me/favorites')
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudieron cargar los favoritos'))
  }

  const favorites = await response.json() as FavoritePlayerDto[]
  return favorites.map((favorite) => favorite.id)
}

export async function addFavorite(playerId: string): Promise<boolean> {
  const response = await authFetch(`/me/favorites/${encodeURIComponent(playerId)}`, { method: 'PUT' })
  if (response.status === 404) return false
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudo agregar el favorito'))
  }
  return true
}

export async function removeFavorite(playerId: string): Promise<void> {
  const response = await authFetch(`/me/favorites/${encodeURIComponent(playerId)}`, { method: 'DELETE' })
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudo quitar el favorito'))
  }
}
