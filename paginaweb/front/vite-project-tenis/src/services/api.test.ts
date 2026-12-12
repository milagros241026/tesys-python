import { afterEach, describe, expect, it, vi } from 'vitest'
import { register } from './api'

describe('registro de cuentas', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('envía usuario y contraseña al endpoint y devuelve el DTO', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      id: 'user-id',
      username: 'tennis-fan',
      role: 'USER',
      createdAt: '2026-12-12T10:00:00',
    }), { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(register('tennis-fan', 'secure-pass-123')).resolves.toMatchObject({
      username: 'tennis-fan',
      role: 'USER',
    })

    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain('/auth/register')
    expect(options?.method).toBe('POST')
    expect(JSON.parse(String(options?.body))).toEqual({
      username: 'tennis-fan',
      password: 'secure-pass-123',
    })
  })

  it('muestra el mensaje de conflicto devuelto por el servidor', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      message: 'username: El nombre de usuario ya está registrado',
    }), { status: 409 })))

    await expect(register('tennis-fan', 'secure-pass-123'))
      .rejects.toThrow('username: El nombre de usuario ya está registrado')
  })
})
