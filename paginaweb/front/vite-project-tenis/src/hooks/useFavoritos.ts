import { useCallback, useEffect, useRef, useState } from 'react'
import { alternarFavorito } from '../data/favorites'
import { addFavorite, getFavoriteIds, removeFavorite } from '../services/favorites'

export function useFavoritos() {
  const [favoritos, setFavoritos] = useState<string[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [idsActualizando, setIdsActualizando] = useState<Set<string>>(() => new Set())
  const [numeroReintento, setNumeroReintento] = useState(0)
  const idsActualizandoRef = useRef(new Set<string>())

  useEffect(() => {
    let vigente = true
    getFavoriteIds()
      .then((ids) => {
        if (vigente) setFavoritos(ids)
      })
      .catch((cause: unknown) => {
        if (vigente) {
          setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los favoritos')
        }
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [numeroReintento])

  const reintentar = useCallback(() => {
    setError(null)
    setCargando(true)
    setNumeroReintento((actual) => actual + 1)
  }, [])

  const toggleFavorito = useCallback(async (jugadorId: string) => {
    if (cargando || error || idsActualizandoRef.current.has(jugadorId)) return

    const yaEsFavorito = favoritos.includes(jugadorId)
    idsActualizandoRef.current.add(jugadorId)
    setIdsActualizando(new Set(idsActualizandoRef.current))
    setError(null)

    try {
      if (yaEsFavorito) {
        await removeFavorite(jugadorId)
      } else if (!await addFavorite(jugadorId)) {
        throw new Error('No se encontró el jugador. Actualizá la lista e intentá de nuevo.')
      }

      setFavoritos((actuales) => alternarFavorito(actuales, jugadorId))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el favorito')
    } finally {
      idsActualizandoRef.current.delete(jugadorId)
      setIdsActualizando(new Set(idsActualizandoRef.current))
    }
  }, [cargando, error, favoritos])

  return {
    favoritos,
    cargandoFavoritos: cargando,
    errorFavoritos: error,
    idsActualizando,
    reintentarFavoritos: reintentar,
    toggleFavorito,
  }
}
