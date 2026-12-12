import { authFetch, clearSession, SESSION_CLEARED_EVENT } from '../services/api'

export { authFetch, clearSession, SESSION_CLEARED_EVENT }
export const logout = clearSession

export function isLoggedIn(): boolean {
  const token = localStorage.getItem('token')
  const expiresAt = Number(localStorage.getItem('expiresAt'))

  if (!token) {
    return false
  }

  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    clearSession()
    return false
  }

  return true
}
