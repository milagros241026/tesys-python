const FAVORITOS_STORAGE_KEY = 'jugadores-favoritos';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function leerFavoritosLocales(storage: Pick<Storage, 'getItem'>): string[] {
  const guardados = storage.getItem(FAVORITOS_STORAGE_KEY);
  if (!guardados) return [];

  return [...new Set(
    guardados
      .split(',')
      .map((id) => id.trim())
      .filter((id) => UUID_PATTERN.test(id)),
  )];
}

export async function migrarFavoritosLocales(
  storage: Pick<Storage, 'getItem' | 'removeItem'>,
  agregarFavorito: (jugadorId: string) => Promise<boolean>,
): Promise<void> {
  const favoritosLocales = leerFavoritosLocales(storage);
  await Promise.all(favoritosLocales.map((jugadorId) => agregarFavorito(jugadorId)));
  storage.removeItem(FAVORITOS_STORAGE_KEY);
}

export function alternarFavorito(favoritos: readonly string[], jugadorId: string): string[] {
  return favoritos.includes(jugadorId)
    ? favoritos.filter((id) => id !== jugadorId)
    : [...favoritos, jugadorId];
}
