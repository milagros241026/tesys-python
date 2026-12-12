import { describe, expect, it } from 'vitest'
import { aGrandSlam, type TournamentDto } from './tournaments'

describe('conversión de torneos de la API', () => {
  it('traduce los campos y conserva el UUID', () => {
    const dto: TournamentDto = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Wimbledon',
      venue: 'All England Lawn Tennis and Croquet Club',
      country: 'Reino Unido',
      city: 'Londres',
      surface: 'Césped',
      months: 'Junio - Julio',
      description: 'El torneo más antiguo.',
      category: 'GRAND_SLAM',
    }

    expect(aGrandSlam(dto)).toEqual({
      id: dto.id,
      nombre: dto.name,
      pais: dto.country,
      ciudad: dto.city,
      superficie: dto.surface,
      fecha: dto.months,
      descripcion: dto.description,
    })
  })
})
