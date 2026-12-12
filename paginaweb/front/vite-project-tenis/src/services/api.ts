const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'
export const SESSION_CLEARED_EVENT = 'tesys:session-cleared'

export interface LoginResponse {
  token: string
  username: string
  roles: string[]
  expiresInMs: number
}

export interface RegisterResponse {
  id: string
  username: string
  role: 'USER'
  createdAt: string
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })

  if (!response.ok) {
    throw new Error(response.status === 401 ? 'Usuario o contraseña incorrectos' : 'No se pudo iniciar sesión')
  }

  return response.json() as Promise<LoginResponse>
}

export async function register(username: string, password: string): Promise<RegisterResponse> {
  const response = await fetch(`${apiBaseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })

  if (!response.ok) {
    const body = await response.text()
    let message = body || 'No se pudo crear la cuenta'
    if (body) {
      try {
        const parsed: unknown = JSON.parse(body)
        if (
          typeof parsed === 'object'
          && parsed !== null
          && 'message' in parsed
          && typeof parsed.message === 'string'
        ) {
          message = parsed.message
        }
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error
      }
    }
    throw new Error(message)
  }

  return response.json() as Promise<RegisterResponse>
}

export async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem('token')
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers })

  if (response.status === 401) {
    clearSession()
  }

  return response
}

export function clearSession(): void {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  localStorage.removeItem('roles')
  localStorage.removeItem('expiresAt')
  window.dispatchEvent(new Event(SESSION_CLEARED_EVENT))
}
