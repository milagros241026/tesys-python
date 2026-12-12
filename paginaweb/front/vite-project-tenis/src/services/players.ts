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
}

export interface Jugador extends JugadorPerfil {
  id: string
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
