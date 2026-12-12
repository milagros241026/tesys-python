import { afterEach, describe, expect, it, vi } from 'vitest'
import { addFavorite, getFavoriteIds, removeFavorite } from './favorites'

describe('favoritos del usuario autenticado', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('consulta los favoritos con el token de sesión', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify([
      { id: 'player-id', name: 'Carlos Alcaraz', country: 'España', ranking: 3, circuit: 'ATP', imageUrl: null },
    ]), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('localStorage', { getItem: () => 'session-token' })

    await expect(getFavoriteIds()).resolves.toEqual(['player-id'])

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain('/me/favorites')
    expect(new Headers(options?.headers).get('Authorization')).toBe('Bearer session-token')
  })

  it('trata un favorito legado que ya no existe como omitido', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 })))
    vi.stubGlobal('localStorage', { getItem: () => 'session-token' })

    await expect(addFavorite('missing-player')).resolves.toBe(false)
  })

  it('quita favoritos con DELETE', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('localStorage', { getItem: () => 'session-token' })

    await expect(removeFavorite('player-id')).resolves.toBeUndefined()
    expect(fetchMock.mock.calls[0][1]?.method).toBe('DELETE')
  })
})
