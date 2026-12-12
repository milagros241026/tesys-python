export type Jugador = 0 | 1
export type MejorDe = 3 | 5

export interface EstadoPartido {
  mejorDe: MejorDe
  puntos: [number, number]
  games: [number, number]
  sets: Array<[number, number]>
  enTiebreak: boolean
  saca: Jugador
  sacaInicialTiebreak: Jugador
  ganador: Jugador | null
}

export function crearEstadoInicial(mejorDe: MejorDe = 3): EstadoPartido {
  return {
    mejorDe,
    puntos: [0, 0],
    games: [0, 0],
    sets: [],
    enTiebreak: false,
    saca: 0,
    sacaInicialTiebreak: 0,
    ganador: null,
  }
}

function cambiarJugador(jugador: Jugador): Jugador {
  return jugador === 0 ? 1 : 0
}

function contarSetsGanados(sets: Array<[number, number]>, jugador: Jugador): number {
  const rival = cambiarJugador(jugador)
  return sets.filter((set) => set[jugador] > set[rival]).length
}

function terminarSet(
  estado: EstadoPartido,
  marcadorSet: [number, number],
  proximoSaque: Jugador,
): EstadoPartido {
  const sets = [...estado.sets, marcadorSet]
  const setsNecesarios = estado.mejorDe === 3 ? 2 : 3
  const ganador = ([0, 1] as const).find(
    (jugador) => contarSetsGanados(sets, jugador) >= setsNecesarios,
  ) ?? null

  return {
    ...estado,
    puntos: [0, 0],
    games: [0, 0],
    sets,
    enTiebreak: false,
    saca: proximoSaque,
    sacaInicialTiebreak: proximoSaque,
    ganador,
  }
}

function sumarPuntoNormal(estado: EstadoPartido, jugador: Jugador): EstadoPartido {
  const puntos: [number, number] = [...estado.puntos]
  const rival = cambiarJugador(jugador)
  puntos[jugador] += 1

  if (puntos[jugador] < 4 || puntos[jugador] - puntos[rival] < 2) {
    return { ...estado, puntos }
  }

  const games: [number, number] = [...estado.games]
  games[jugador] += 1
  const proximoSaque = cambiarJugador(estado.saca)

  if (games[0] === 6 && games[1] === 6) {
    return {
      ...estado,
      puntos: [0, 0],
      games,
      enTiebreak: true,
      saca: proximoSaque,
      sacaInicialTiebreak: proximoSaque,
    }
  }

  if (games[jugador] >= 6 && games[jugador] - games[rival] >= 2) {
    return terminarSet(estado, games, proximoSaque)
  }

  return { ...estado, puntos: [0, 0], games, saca: proximoSaque }
}

function sumarPuntoTiebreak(estado: EstadoPartido, jugador: Jugador): EstadoPartido {
  const puntos: [number, number] = [...estado.puntos]
  const rival = cambiarJugador(jugador)
  puntos[jugador] += 1

  if (puntos[jugador] >= 7 && puntos[jugador] - puntos[rival] >= 2) {
    const marcadorSet: [number, number] = jugador === 0 ? [7, 6] : [6, 7]
    return terminarSet(estado, marcadorSet, cambiarJugador(estado.sacaInicialTiebreak))
  }

  const totalPuntos = puntos[0] + puntos[1]
  const proximoSaque = totalPuntos % 2 === 1
    ? cambiarJugador(estado.saca)
    : estado.saca

  return { ...estado, puntos, saca: proximoSaque }
}

export function sumarPunto(estado: EstadoPartido, jugador: Jugador): EstadoPartido {
  if (estado.ganador !== null) {
    return estado
  }

  return estado.enTiebreak
    ? sumarPuntoTiebreak(estado, jugador)
    : sumarPuntoNormal(estado, jugador)
}
