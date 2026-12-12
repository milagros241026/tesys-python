import type { JugadorPerfil } from '../components/PlayerProfile'
import { authFetch } from './api'

export interface PlayerDto {
  id: string
  name: string
  country: string
  birthDate: string
  hand: string
  ranking: number
  circuit: JugadorPerfil['circuito']
  imageUrl: string | null
  photoAuthor: string | null
  photoLicense: string | null
  photoSource: string | null
  description: string | null
}

export interface PlayerWriteRequest {
  name: string
  country: string
  birthDate: string
  hand: string
  ranking: number
  circuit: JugadorPerfil['circuito']
  imageUrl: string | null
  photoAuthor: string | null
  photoLicense: string | null
  photoSource: string | null
  description: string | null
}

export interface Jugador extends JugadorPerfil {
  id: string
  descripcion?: string
  autorFoto: string | null
  licenciaFoto: string | null
  fuenteFoto: string | null
}

export function aJugador(dto: PlayerDto): Jugador {
  const foto = dto.photoAuthor && dto.photoLicense && dto.photoSource
    ? {
        autor: dto.photoAuthor,
        licencia: dto.photoLicense,
        fuente: dto.photoSource,
      }
    : undefined

  return {
    id: dto.id,
    nombre: dto.name,
    pais: dto.country,
    nacimiento: dto.birthDate,
    mano: dto.hand,
    ranking: dto.ranking,
    circuito: dto.circuit,
    imagen: dto.imageUrl ?? undefined,
    foto,
    descripcion: dto.description ?? undefined,
    autorFoto: dto.photoAuthor,
    licenciaFoto: dto.photoLicense,
    fuenteFoto: dto.photoSource,
  }
}

export async function getPlayers(): Promise<Jugador[]> {
  const response = await authFetch('/players')

  if (!response.ok) {
    throw new Error(`No se pudieron cargar los jugadores (${response.status})`)
  }

  const players = await response.json() as PlayerDto[]
  return players.map(aJugador)
}

async function ensureSuccessful(response: Response, action: string): Promise<void> {
  if (response.ok) return

  const body = await response.text()
  let message = body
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

  throw new Error(message || `${action} (${response.status})`)
}

export async function createPlayer(request: PlayerWriteRequest): Promise<Jugador> {
  const response = await authFetch('/players', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  await ensureSuccessful(response, 'No se pudo crear el jugador')
  return aJugador(await response.json() as PlayerDto)
}

export async function updatePlayer(id: string, request: PlayerWriteRequest): Promise<Jugador> {
  const response = await authFetch(`/players/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  await ensureSuccessful(response, 'No se pudo actualizar el jugador')
  return aJugador(await response.json() as PlayerDto)
}

export async function deletePlayer(id: string): Promise<void> {
  const response = await authFetch(`/players/${id}`, { method: 'DELETE' })
  await ensureSuccessful(response, 'No se pudo borrar el jugador')
}
