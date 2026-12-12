import { useState, type FormEvent } from 'react'
import { register } from '../services/api'

interface RegisterFormProps {
  onBackToLogin: () => void
  onRegistered: (username: string) => void
}

export default function RegisterForm({ onBackToLogin, onRegistered }: RegisterFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (username.trim().length < 3 || username.trim().length > 50) {
      setError('El usuario debe tener entre 3 y 50 caracteres')
      return
    }
    if (password.length < 8 || password.length > 72) {
      setError('La contraseña debe tener entre 8 y 72 caracteres')
      return
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)
    try {
      const account = await register(username.trim(), password)
      onRegistered(account.username)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-center text-2xl font-semibold text-gray-800">Crear cuenta</h2>

      <div className="space-y-1">
        <label htmlFor="register-username" className="block text-sm font-medium text-gray-700">
          Usuario
        </label>
        <input
          id="register-username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
          minLength={3}
          maxLength={50}
          autoComplete="username"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="register-password" className="block text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <input
          id="register-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="register-confirm-password" className="block text-sm font-medium text-gray-700">
          Confirmar contraseña
        </label>
        <input
          id="register-confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          autoComplete="new-password"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
      <button
        type="button"
        onClick={onBackToLogin}
        className="w-full text-sm font-medium text-blue-700 underline"
      >
        Volver a iniciar sesión
      </button>
    </form>
  )
}
