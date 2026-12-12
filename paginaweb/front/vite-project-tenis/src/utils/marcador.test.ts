import { describe, expect, it } from 'vitest'
import { crearEstadoInicial, sumarPunto, type EstadoPartido } from './marcador'

function estadoCon(cambios: Partial<EstadoPartido>): EstadoPartido {
  return { ...crearEstadoInicial(), ...cambios }
}

describe('marcador de tenis', () => {
  it('resuelve iguales, ventaja, vuelta a iguales y game', () => {
    const inicial = estadoCon({ puntos: [3, 3] })

    const ventajaUno = sumarPunto(inicial, 0)
    expect(ventajaUno.puntos).toEqual([4, 3])
    expect(inicial.puntos).toEqual([3, 3])

    const iguales = sumarPunto(ventajaUno, 1)
    expect(iguales.puntos).toEqual([4, 4])

    const ventajaDos = sumarPunto(iguales, 1)
    expect(ventajaDos.puntos).toEqual([4, 5])

    const game = sumarPunto(ventajaDos, 1)
    expect(game.puntos).toEqual([0, 0])
    expect(game.games).toEqual([0, 1])
    expect(game.saca).toBe(1)
  })

  it('inicia tie-break en 6-6 y cierra el set con 7-5', () => {
    const estadoAntesDelGame = estadoCon({
      puntos: [3, 2],
      games: [5, 6],
      saca: 0,
    })

    const tiebreak = sumarPunto(estadoAntesDelGame, 0)
    expect(tiebreak.games).toEqual([6, 6])
    expect(tiebreak.enTiebreak).toBe(true)
    expect(tiebreak.saca).toBe(1)

    const finalTiebreak = estadoCon({
      games: [6, 6],
      puntos: [6, 5],
      enTiebreak: true,
      saca: 1,
      sacaInicialTiebreak: 1,
    })
    const setTerminado = sumarPunto(finalTiebreak, 0)

    expect(setTerminado.sets).toEqual([[7, 6]])
    expect(setTerminado.games).toEqual([0, 0])
    expect(setTerminado.puntos).toEqual([0, 0])
    expect(setTerminado.enTiebreak).toBe(false)
    expect(setTerminado.saca).toBe(0)
  })

  it('cambia el saque del tie-break después del primer punto y cada dos puntos', () => {
    const inicio = estadoCon({
      enTiebreak: true,
      saca: 0,
      sacaInicialTiebreak: 0,
    })

    const puntoUno = sumarPunto(inicio, 0)
    const puntoDos = sumarPunto(puntoUno, 1)
    const puntoTres = sumarPunto(puntoDos, 0)

    expect(puntoUno.saca).toBe(1)
    expect(puntoDos.saca).toBe(1)
    expect(puntoTres.saca).toBe(0)
  })

  it('termina al ganar dos sets en mejor de 3 y tres en mejor de 5', () => {
    const antesDelSegundoSet = {
      games: [5, 4] as [number, number],
      puntos: [3, 2] as [number, number],
      sets: [[6, 3] as [number, number]],
    }

    const mejorDeTres = sumarPunto(estadoCon({ ...antesDelSegundoSet, mejorDe: 3 }), 0)
    expect(mejorDeTres.ganador).toBe(0)

    const mejorDeCinco = sumarPunto(estadoCon({ ...antesDelSegundoSet, mejorDe: 5 }), 0)
    expect(mejorDeCinco.ganador).toBeNull()

    const antesDelTercerSet = {
      ...mejorDeCinco,
      games: [5, 4] as [number, number],
      puntos: [3, 2] as [number, number],
    }
    expect(sumarPunto(antesDelTercerSet, 0).ganador).toBe(0)
  })
})
