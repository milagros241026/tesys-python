const FAVORITOS_STORAGE_KEY = 'jugadores-favoritos';

export function leerFavoritos(
  storage: Pick<Storage, 'getItem'>,
  jugadorIds: readonly string[]
): string[] {
  const guardados = storage.getItem(FAVORITOS_STORAGE_KEY);
  if (!guardados) return [];

  const idsValidos = new Set(jugadorIds);
  return guardados
    .split(',')
    .filter((id) => idsValidos.has(id));
}

export function guardarFavoritos(
  storage: Pick<Storage, 'setItem'>,
  favoritos: readonly string[]
): void {
  storage.setItem(FAVORITOS_STORAGE_KEY, favoritos.join(','));
}

export function alternarFavorito(favoritos: readonly string[], jugadorId: string): string[] {
  return favoritos.includes(jugadorId)
    ? favoritos.filter((id) => id !== jugadorId)
    : [...favoritos, jugadorId];
}
