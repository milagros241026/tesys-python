import { afterEach, describe, expect, it, vi } from 'vitest'
import { isLoggedIn, SESSION_CLEARED_EVENT } from './AuthFetch'

function stubSession(expiresAt: number) {
  const values = new Map<string, string>([
    ['token', 'test-token'],
    ['username', 'admin'],
    ['roles', '["ADMIN"]'],
    ['expiresAt', String(expiresAt)],
  ])
  const windowTarget = new EventTarget()

  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    removeItem: (key: string) => values.delete(key),
  })
  vi.stubGlobal('window', windowTarget)

  return { values, windowTarget }
}

describe('sesión de usuario', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mantiene una sesión cuyo token todavía no venció', () => {
    const { values } = stubSession(Date.now() + 60_000)

    expect(isLoggedIn()).toBe(true)
    expect(values.has('token')).toBe(true)
  })

  it('limpia una sesión vencida y notifica el cierre', () => {
    const { values, windowTarget } = stubSession(Date.now() - 1)
    const sessionCleared = vi.fn()
    windowTarget.addEventListener(SESSION_CLEARED_EVENT, sessionCleared)

    expect(isLoggedIn()).toBe(false)
    expect(values.has('token')).toBe(false)
    expect(values.has('username')).toBe(false)
    expect(values.has('roles')).toBe(false)
    expect(values.has('expiresAt')).toBe(false)
    expect(sessionCleared).toHaveBeenCalledOnce()
  })
})
