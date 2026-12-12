import type { GrandSlam } from '../types/GrandSlam'
import { authFetch } from './api'

export interface TournamentDto {
  id: string
  name: string
  venue: string
  country: string
  city: string
  surface: string
  months: string
  description: string
  category: string
}

export function aGrandSlam(dto: TournamentDto): GrandSlam {
  return {
    id: dto.id,
    nombre: dto.name,
    pais: dto.country,
    ciudad: dto.city,
    superficie: dto.surface,
    fecha: dto.months,
    descripcion: dto.description,
  }
}

export async function getGrandSlams(): Promise<GrandSlam[]> {
  const response = await authFetch('/tournaments?category=GRAND_SLAM')

  if (!response.ok) {
    throw new Error(`No se pudieron cargar los torneos (${response.status})`)
  }

  const tournaments = await response.json() as TournamentDto[]
  return tournaments.map(aGrandSlam)
}
