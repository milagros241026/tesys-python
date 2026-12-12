import { useState, type FormEvent } from 'react'
import { clearSession } from './AuthFetch'
import RegisterForm from './RegisterForm'
import { migrarFavoritosLocales } from '../data/favorites'
import { addFavorite } from '../services/favorites'
import { login } from '../services/api'

interface LoginFormProps {
  onLoginSuccess: (username: string, roles: string[]) => void
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [registroAbierto, setRegistroAbierto] = useState(false)
  const [registroExitoso, setRegistroExitoso] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setRegistroExitoso(false)
    setLoading(true)

    try {
      const data = await login(username, password)

      localStorage.setItem('token', data.token)
      localStorage.setItem('username', data.username)
      localStorage.setItem('roles', JSON.stringify(data.roles))
      localStorage.setItem('expiresAt', String(Date.now() + data.expiresInMs))

      try {
        await migrarFavoritosLocales(localStorage, addFavorite)
      } catch (cause) {
        clearSession()
        throw new Error(
          `No se pudieron sincronizar tus favoritos. Volvé a intentarlo. ${
            cause instanceof Error ? cause.message : ''
          }`.trim(),
          { cause },
        )
      }

      onLoginSuccess(data.username, data.roles)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  if (registroAbierto) {
    return (
      <RegisterForm
        onBackToLogin={() => setRegistroAbierto(false)}
        onRegistered={(registeredUsername) => {
          setUsername(registeredUsername)
          setPassword('')
          setRegistroAbierto(false)
          setRegistroExitoso(true)
        }}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-center text-2xl font-semibold text-gray-800">
        Iniciar sesión
      </h2>

      <div className="space-y-1">
        <label htmlFor="username" className="block text-sm font-medium text-gray-700">
          Usuario
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}
      {registroExitoso && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          Cuenta creada. Ya podés iniciar sesión.
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Ingresando...' : 'Ingresar'}
      </button>
      <a
        href="#crear-cuenta"
        onClick={(event) => {
          event.preventDefault()
          setRegistroAbierto(true)
        }}
        className="block text-center text-sm font-medium text-blue-700 underline"
      >
        Crear cuenta
      </a>
    </form>
  )
}
