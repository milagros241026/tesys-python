import { describe, expect, it } from 'vitest'
import { aJugador, type PlayerDto } from './players'

describe('conversión de jugadores de la API', () => {
  it('traduce los campos y conserva el UUID y los créditos de la foto', () => {
    const dto: PlayerDto = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Carlos Alcaraz',
      country: 'España 🇪🇸',
      birthDate: '2003-05-05',
      hand: 'Derecha',
      ranking: 3,
      circuit: 'ATP',
      imageUrl: '/jugadores/alcaraz.jpg',
      photoAuthor: 'Barcex',
      photoLicense: 'CC BY-SA 4.0',
      photoSource: 'https://example.test/photo',
      description: null,
    }

    expect(aJugador(dto)).toEqual({
      id: dto.id,
      nombre: dto.name,
      pais: dto.country,
      nacimiento: dto.birthDate,
      mano: dto.hand,
      ranking: dto.ranking,
      circuito: dto.circuit,
      imagen: dto.imageUrl,
      foto: {
        autor: dto.photoAuthor,
        licencia: dto.photoLicense,
        fuente: dto.photoSource,
      },
      descripcion: undefined,
      autorFoto: dto.photoAuthor,
      licenciaFoto: dto.photoLicense,
      fuenteFoto: dto.photoSource,
    })
  })

  it('omite los créditos de foto cuando no están completos', () => {
    const jugador = aJugador({
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Novak Djokovic',
      country: 'Serbia 🇷🇸',
      birthDate: '1987-05-22',
      hand: 'Derecha',
      ranking: 12,
      circuit: 'ATP',
      imageUrl: '/jugadores/djokovic.png',
      photoAuthor: null,
      photoLicense: null,
      photoSource: null,
      description: null,
    })

    expect(jugador.foto).toBeUndefined()
    expect(jugador.id).toBe('550e8400-e29b-41d4-a716-446655440001')
    expect(jugador.descripcion).toBeUndefined()
    expect(jugador.autorFoto).toBeNull()
    expect(jugador.licenciaFoto).toBeNull()
    expect(jugador.fuenteFoto).toBeNull()
  })
})
