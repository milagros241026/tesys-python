import { describe, expect, it } from 'vitest';
import { alternarFavorito, guardarFavoritos, leerFavoritos } from './favorites';

function createStorage(initialValue: string | null = null) {
  let value = initialValue;
  return {
    getItem: () => value,
    setItem: (_key: string, nextValue: string) => {
      value = nextValue;
    },
  };
}

describe('favoritos de jugadores', () => {
  it('carga solo IDs UUID que existen en la lista de jugadores', () => {
    const storage = createStorage(
      '550e8400-e29b-41d4-a716-446655440000,550e8400-e29b-41d4-a716-446655440001,invalid',
    );

    expect(leerFavoritos(storage, [
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
      '550e8400-e29b-41d4-a716-446655440002',
    ])).toEqual([
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
    ])
  });

  it('persiste los favoritos para poder cargarlos nuevamente', () => {
    const storage = createStorage();

    guardarFavoritos(storage, [
      '550e8400-e29b-41d4-a716-446655440001',
      '550e8400-e29b-41d4-a716-446655440003',
    ]);

    expect(leerFavoritos(storage, [
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
      '550e8400-e29b-41d4-a716-446655440002',
      '550e8400-e29b-41d4-a716-446655440003',
    ])).toEqual([
      '550e8400-e29b-41d4-a716-446655440001',
      '550e8400-e29b-41d4-a716-446655440003',
    ])
  });

  it('agrega y quita un jugador sin cambiar los otros favoritos', () => {
    expect(alternarFavorito(['id-1', 'id-3'], 'id-2')).toEqual(['id-1', 'id-3', 'id-2']);
    expect(alternarFavorito(['id-1', 'id-2', 'id-3'], 'id-2')).toEqual(['id-1', 'id-3']);
  });
});
