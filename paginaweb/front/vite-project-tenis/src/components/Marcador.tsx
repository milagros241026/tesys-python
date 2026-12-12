import { useState } from 'react'
import {
  crearEstadoInicial,
  sumarPunto,
  type EstadoPartido,
  type Jugador,
  type MejorDe,
} from '../utils/marcador'
import './Marcador.css'

function mostrarPunto(estado: EstadoPartido, jugador: Jugador): string {
  if (estado.enTiebreak) {
    return String(estado.puntos[jugador])
  }

  const [puntosUno, puntosDos] = estado.puntos
  if (puntosUno >= 3 && puntosDos >= 3) {
    if (puntosUno === puntosDos) {
      return 'Iguales'
    }

    return estado.puntos[jugador] > estado.puntos[jugador === 0 ? 1 : 0] ? 'Ad' : '40'
  }

  return ['0', '15', '30', '40'][estado.puntos[jugador]] ?? '40'
}

export default function Marcador() {
  const [mejorDe, setMejorDe] = useState<MejorDe>(3)
  const [history, setHistory] = useState<EstadoPartido[]>([crearEstadoInicial(3)])
  const [nombres, setNombres] = useState<[string, string]>(['Jugador 1', 'Jugador 2'])
  const estado = history[history.length - 1]
  const nombresVisibles = nombres.map((nombre, index) => nombre.trim() || `Jugador ${index + 1}`)
  const setsVisibles = estado.ganador === null
    ? [...estado.sets, estado.games]
    : estado.sets
  const gridTemplateColumns = `minmax(132px, 1fr) repeat(${setsVisibles.length}, minmax(40px, 56px)) minmax(76px, 100px)`

  const sumarPuntoJugador = (jugador: Jugador) => {
    setHistory((estados) => [
      ...estados,
      sumarPunto(estados[estados.length - 1], jugador),
    ])
  }

  const cambiarFormato = (formato: string) => {
    const nuevoMejorDe: MejorDe = formato === '5' ? 5 : 3
    setMejorDe(nuevoMejorDe)
    setHistory([crearEstadoInicial(nuevoMejorDe)])
  }

  const cambiarNombre = (jugador: Jugador, nombre: string) => {
    setNombres((actuales) => {
      const nuevos: [string, string] = [...actuales]
      nuevos[jugador] = nombre
      return nuevos
    })
  }

  const deshacer = () => {
    setHistory((estados) => estados.length > 1 ? estados.slice(0, -1) : estados)
  }

  const reiniciar = () => {
    setHistory([crearEstadoInicial(mejorDe)])
  }

  return (
    <div className="marcador-widget">
      <div className="marcador-toolbar">
        <label className="marcador-format">
          Formato
          <select value={mejorDe} onChange={(event) => cambiarFormato(event.currentTarget.value)}>
            <option value={3}>Mejor de 3 sets</option>
            <option value={5}>Mejor de 5 sets</option>
          </select>
        </label>
        <span className="marcador-format-note">Cambiar el formato reinicia el marcador.</span>
      </div>

      <div className="marcador-table" role="table" aria-label="Marcador del partido">
        <div className="marcador-score-row marcador-score-header" role="row" style={{ gridTemplateColumns }}>
          <span role="columnheader">Jugador</span>
          {setsVisibles.map((_, index) => (
            <span role="columnheader" key={`set-${index}`}>Set {index + 1}</span>
          ))}
          <span role="columnheader">{estado.enTiebreak ? 'Tie-break' : 'Puntos'}</span>
        </div>

        {([0, 1] as const).map((jugador) => (
          <div className="marcador-score-row" role="row" style={{ gridTemplateColumns }} key={jugador}>
            <div className="marcador-player-cell" role="cell">
              <input
                aria-label={`Nombre del jugador ${jugador + 1}`}
                value={nombres[jugador]}
                onChange={(event) => cambiarNombre(jugador, event.currentTarget.value)}
              />
              {estado.ganador === null && estado.saca === jugador && (
                <span className="marcador-server">Saca</span>
              )}
              {estado.ganador === jugador && <span className="marcador-winner">Ganador</span>}
            </div>
            {setsVisibles.map((set, index) => (
              <span className="marcador-set-score" role="cell" key={`set-${index}`}>
                {set[jugador]}
              </span>
            ))}
            <strong className="marcador-point-score" role="cell">
              {estado.ganador === null ? mostrarPunto(estado, jugador) : '—'}
            </strong>
          </div>
        ))}
      </div>

      {estado.ganador !== null && (
        <p className="marcador-result" role="status">
          {nombresVisibles[estado.ganador]} ganó el partido.
        </p>
      )}

      <div className="marcador-actions">
        {([0, 1] as const).map((jugador) => (
          <button
            className="marcador-point-button"
            disabled={estado.ganador !== null}
            key={jugador}
            onClick={() => sumarPuntoJugador(jugador)}
            type="button"
          >
            Punto para {nombresVisibles[jugador]}
          </button>
        ))}
        <button
          className="marcador-secondary-button"
          disabled={history.length <= 1}
          onClick={deshacer}
          type="button"
        >
          Deshacer
        </button>
        <button className="marcador-secondary-button" onClick={reiniciar} type="button">
          Reiniciar
        </button>
      </div>
    </div>
  )
}
