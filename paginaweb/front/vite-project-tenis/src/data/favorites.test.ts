import { describe, expect, it } from 'vitest';
import { alternarFavorito, leerFavoritosLocales, migrarFavoritosLocales } from './favorites';

function createStorage(initialValue: string | null = null) {
  let value = initialValue;
  return {
    getItem: () => value,
    removeItem: () => {
      value = null;
    },
  };
}

describe('favoritos de jugadores', () => {
  it('lee IDs locales únicos y descarta entradas vacías', () => {
    const storage = createStorage(
      '550e8400-e29b-41d4-a716-446655440000,550e8400-e29b-41d4-a716-446655440001,550e8400-e29b-41d4-a716-446655440000,invalid',
    );

    expect(leerFavoritosLocales(storage)).toEqual([
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
    ])
  });

  it('migra los favoritos locales y limpia el respaldo solo al completar', async () => {
    const ids = [
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
    ];
    const storage = createStorage(`${ids[0]},${ids[1]},${ids[0]}`);
    const agregados: string[] = [];
    const agregarFavorito = async (id: string) => {
      agregados.push(id);
      return true;
    };

    await migrarFavoritosLocales(storage, agregarFavorito);

    expect(agregados).toEqual(ids);
    expect(storage.getItem()).toBeNull();
  });

  it('conserva los favoritos locales si la sincronización falla', async () => {
    const ids = [
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
    ];
    const storage = createStorage(ids.join(','));

    await expect(migrarFavoritosLocales(storage, async (id) => {
      if (id === ids[1]) throw new Error('API no disponible');
      return true;
    })).rejects.toThrow('API no disponible');

    expect(storage.getItem()).toBe(ids.join(','));
  });

  it('agrega y quita un jugador sin cambiar los otros favoritos', () => {
    expect(alternarFavorito(['id-1', 'id-3'], 'id-2')).toEqual(['id-1', 'id-3', 'id-2']);
    expect(alternarFavorito(['id-1', 'id-2', 'id-3'], 'id-2')).toEqual(['id-1', 'id-3']);
  });
});
