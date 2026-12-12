import { useEffect, useMemo, useState } from 'react';
import { CircularProgress } from '@mui/material';
import { Star } from 'lucide-react';
import PlayerProfile from '../components/PlayerProfile';
import RankingFAQ from '../components/RankingFAQ';
import { alternarFavorito, guardarFavoritos, leerFavoritos } from './favorites';
import { getHeadToHead, type HeadToHeadResponse } from '../services/matches';
import { getPlayers, type Jugador } from '../services/players';
import './jugadores.css';

type FiltroCircuito = 'Todos' | 'ATP' | 'WTA';
type OrdenJugadores = 'ranking' | 'edad' | 'nombre';

function calcularEdad(fechaNacimiento: string): number {
  const hoy = new Date();
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`);

  let edad = hoy.getFullYear() - nacimiento.getFullYear();

  const diferenciaMeses = hoy.getMonth() - nacimiento.getMonth();

  if (
    diferenciaMeses < 0 ||
    (diferenciaMeses === 0 && hoy.getDate() < nacimiento.getDate())
  ) {
    edad--;
  }

  return edad;
}

function formatearFechaPartido(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio}`;
}

function Jugadores() {
  const [jugadores, setJugadores] = useState<Jugador[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCircuito, setFiltroCircuito] = useState<FiltroCircuito>('Todos');
  const [ordenJugadores, setOrdenJugadores] = useState<OrdenJugadores>('ranking');
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [favoritosInicializados, setFavoritosInicializados] = useState(false);
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [perfilAbierto, setPerfilAbierto] = useState<Jugador | null>(null);
  const [jugadorAId, setJugadorAId] = useState('');
  const [jugadorBId, setJugadorBId] = useState('');
  const [caraACara, setCaraACara] = useState<HeadToHeadResponse | null>(null);
  const [cargandoCaraACara, setCargandoCaraACara] = useState(true);
  const [errorCaraACara, setErrorCaraACara] = useState<string | null>(null);

  const jugadorA = jugadores.find((jugador) => jugador.id === jugadorAId) ?? jugadores[0];
  const jugadorB = jugadores.find((jugador) => jugador.id === jugadorBId) ?? jugadores[1] ?? jugadorA;

  const victoriasA = caraACara?.winsA ?? 0;
  const victoriasB = caraACara?.winsB ?? 0;

  useEffect(() => {
    let vigente = true;

    const cargarJugadores = async () => {
      try {
        const datos = await getPlayers();
        if (!vigente) return;

        setJugadores(datos);
        setJugadorAId(datos[0]?.id ?? '');
        setJugadorBId(datos[1]?.id ?? datos[0]?.id ?? '');
        setFavoritos(leerFavoritos(localStorage, datos.map((jugador) => jugador.id)));
        setFavoritosInicializados(true);
      } catch (error) {
        if (vigente) {
          setError(error instanceof Error ? error.message : 'No se pudieron cargar los jugadores');
        }
      } finally {
        if (vigente) setCargando(false);
      }
    };

    void cargarJugadores();
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    if (!jugadorAId || !jugadorBId) {
      setCaraACara(null);
      return;
    }

    let vigente = true;
    setCargandoCaraACara(true);
    setErrorCaraACara(null);

    const cargarCaraACara = async () => {
      try {
        const resultado = await getHeadToHead(jugadorAId, jugadorBId);
        if (vigente) setCaraACara(resultado);
      } catch (error) {
        if (vigente) {
          setErrorCaraACara(error instanceof Error ? error.message : 'No se pudo cargar el cara a cara');
        }
      } finally {
        if (vigente) setCargandoCaraACara(false);
      }
    };

    void cargarCaraACara();
    return () => {
      vigente = false;
    };
  }, [jugadorAId, jugadorBId]);

  useEffect(() => {
    if (favoritosInicializados) {
      guardarFavoritos(localStorage, favoritos);
    }
  }, [favoritos, favoritosInicializados]);

  const toggleFavorito = (jugadorId: string) => {
    setFavoritos((actuales) => alternarFavorito(actuales, jugadorId));
  };

  const jugadoresFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase('es');

    return jugadores
      .filter((jugador) =>
        jugador.nombre.toLocaleLowerCase('es').includes(termino)
        && (filtroCircuito === 'Todos' || jugador.circuito === filtroCircuito)
        && (!soloFavoritos || favoritos.includes(jugador.id))
      )
      .sort((a, b) => {
        const comparacion = ordenJugadores === 'ranking'
          ? a.ranking - b.ranking
          : ordenJugadores === 'edad'
            ? Date.parse(b.nacimiento) - Date.parse(a.nacimiento)
            : a.nombre.localeCompare(b.nombre, 'es');

        return comparacion || a.nombre.localeCompare(b.nombre, 'es');
      });
  }, [busqueda, filtroCircuito, favoritos, ordenJugadores, soloFavoritos, jugadores]);

  if (cargando) {
    return (
      <div className="jugadores-cargando" role="status">
        <CircularProgress size={28} aria-label="Cargando jugadores" />
        <span>Cargando jugadores...</span>
      </div>
    );
  }

  if (error) {
    return <p className="jugadores-vacio" role="alert">No se pudieron cargar los jugadores: {error}</p>;
  }

  if (!jugadorA || !jugadorB) {
    return <p className="jugadores-vacio" role="status">No hay jugadores disponibles.</p>;
  }

  return (
    <section className="jugadores">
      <style>{`
        .h2h-panel { margin-top:56px; padding:30px; border:1px solid #e2e9e2; border-radius:16px; background:#fff; box-shadow:0 8px 30px rgba(23,76,56,.06); }
        .h2h-heading { display:flex; align-items:end; justify-content:space-between; gap:16px; margin-bottom:24px; }
        .h2h-heading h2 { margin:4px 0 0; color:#1b4332; text-align:left; }
        .h2h-eyebrow { margin:0; color:#64806d; font-size:10px; font-weight:800; letter-spacing:1.5px; }
        .h2h-tour { color:#859087; font-size:10px; font-weight:750; letter-spacing:1px; }
        .h2h-selectors { display:grid; grid-template-columns:1fr auto 1fr; align-items:end; gap:20px; max-width:760px; margin:0 auto 24px; }
        .h2h-selectors label { display:grid; gap:8px; color:#657168; font-size:11px; font-weight:700; }
        .h2h-selectors select { width:100%; min-height:44px; padding:0 12px; border:1px solid #dce5dc; border-radius:8px; background:#fbfcfa; color:#203b2c; font-size:13px; }
        .h2h-vs { padding-bottom:13px; color:#92a097; font-size:11px; font-weight:800; }
        .h2h-scoreboard { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:18px; padding:22px; border-radius:12px; background:#f2f6f1; }
        .h2h-player { display:flex; min-width:0; align-items:center; gap:14px; }
        .h2h-player img { width:62px; height:62px; flex:0 0 auto; border-radius:50%; background:#dfe8df; object-fit:cover; }
        .h2h-player div { display:grid; gap:6px; }
        .h2h-player span { color:#829086; font-size:9px; font-weight:800; letter-spacing:1px; }
        .h2h-player strong { color:#1d3929; font-size:15px; }
        .h2h-player-right { justify-content:flex-end; text-align:right; }
        .h2h-record { display:flex; align-items:center; gap:13px; color:#78857c; font-size:10px; }
        .h2h-record strong { color:#174c38; font-size:29px; letter-spacing:-1px; }
        .h2h-table-wrap { overflow-x:auto; margin-top:24px; }
        .h2h-table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; }
        .h2h-table th { padding:11px 13px; border-bottom:1px solid #e7ece7; color:#869188; font-size:9px; font-weight:800; letter-spacing:.8px; text-transform:uppercase; }
        .h2h-table td { padding:14px 13px; border-bottom:1px solid #eff2ee; color:#59675e; font-size:12px; }
        .h2h-table tr:last-child td { border-bottom:0; }
        .h2h-table .h2h-winner { color:#174c38; font-weight:750; }
        .h2h-empty, .h2h-error, .h2h-loading { margin:24px 0 0; color:#68766d; font-size:12px; text-align:center; }
        .h2h-error { color:#a33b32; }
        .jugador-ranking { display:inline-flex; align-items:center; gap:6px; margin:0 0 10px; padding:5px 8px; border-radius:6px; background:#edf4ec; color:#174c38; font-size:11px; font-weight:750; }
        .jugador-ranking small { color:#77877a; font-size:9px; font-weight:700; }
        .jugador-image-credit { display:block; padding:6px 10px; color:#77817a; font-size:9px; text-align:center; }
        .jugador-image-credit a { color:inherit; }
        .h2h-ranking { color:#6e7e72; font-size:10px; font-weight:700; }
        .h2h-photo-credit { color:#77817a; font-size:8px; }
        .h2h-photo-credit a { color:inherit; }
        .perfil-button { margin-top:8px; padding:9px 12px; border:0; border-radius:7px; background:#174c38; color:white; font-size:11px; font-weight:700; cursor:pointer; }
        .perfil-button:hover { background:#103b2b; }
        @media (max-width:600px) {
          .h2h-panel { margin-top:38px; padding:20px 15px; }
          .h2h-heading { align-items:start; }
          .h2h-heading h2 { font-size:25px; }
          .h2h-tour { max-width:85px; text-align:right; line-height:1.5; }
          .h2h-selectors { grid-template-columns:1fr 25px 1fr; gap:8px; }
          .h2h-selectors select { padding:0 7px; font-size:11px; }
          .h2h-scoreboard { gap:8px; padding:15px 10px; }
          .h2h-player { gap:7px; }
          .h2h-player img { width:40px; height:40px; }
          .h2h-player span { font-size:7px; }
          .h2h-player strong { font-size:11px; }
          .h2h-record { gap:5px; font-size:8px; }
          .h2h-record strong { font-size:21px; }
        }
      `}</style>
      <h2>🎾 Jugadores de tenis</h2>

      <div className="jugadores-controles">
        <label className="jugadores-control">
          <span>Buscar jugador</span>
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            className="jugadores-buscador"
          />
        </label>

        <label className="jugadores-control">
          <span>Circuito</span>
          <select
            aria-label="Filtrar por circuito"
            value={filtroCircuito}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (value === 'Todos' || value === 'ATP' || value === 'WTA') {
                setFiltroCircuito(value);
              }
            }}
          >
            <option value="Todos">Todos</option>
            <option value="ATP">ATP</option>
            <option value="WTA">WTA</option>
          </select>
        </label>

        <label className="jugadores-control">
          <span>Ordenar por</span>
          <select
            aria-label="Ordenar jugadores por"
            value={ordenJugadores}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (value === 'ranking' || value === 'edad' || value === 'nombre') {
                setOrdenJugadores(value);
              }
            }}
          >
            <option value="ranking">Ranking</option>
            <option value="edad">Edad</option>
            <option value="nombre">Nombre</option>
          </select>
        </label>
      </div>

      <p style={{ margin: '0 0 14px', color: '#859087', fontSize: 11 }}>
        Rankings individuales ATP y WTA · actualización: 9 de noviembre de 2026
      </p>
      <label className="jugadores-favoritos-toggle">
        <input
          type="checkbox"
          checked={soloFavoritos}
          onChange={(event) => setSoloFavoritos(event.target.checked)}
        />
        <span>Ver solo favoritos</span>
      </label>
      <div className="jugadores-contenedor">
        {jugadoresFiltrados.length === 0 ? (
          <p className="jugadores-vacio" role="status">No se encontraron jugadores</p>
        ) : jugadoresFiltrados.map((jugador) => (
          <div className="jugador-card" key={jugador.id}>

            {jugador.imagen && <img
              src={jugador.imagen}
              alt={jugador.nombre}
              className="jugador-imagen"
            />}
            {jugador.imagen && jugador.foto && <small className="jugador-image-credit">
              Foto: <a href={jugador.foto.fuente} target="_blank" rel="noreferrer">{jugador.foto.autor}</a> · {jugador.foto.licencia}
            </small>}

            <div className="jugador-info">
              <div className="jugador-titulo">
                <h3>{jugador.nombre}</h3>
                <button
                  type="button"
                  className={`favorito-button${favoritos.includes(jugador.id) ? ' favorito-button-activo' : ''}`}
                  onClick={() => toggleFavorito(jugador.id)}
                  aria-label={`${favoritos.includes(jugador.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}: ${jugador.nombre}`}
                  aria-pressed={favoritos.includes(jugador.id)}
                  title={favoritos.includes(jugador.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                >
                  <Star size={20} fill={favoritos.includes(jugador.id) ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              </div>
              <p className="jugador-ranking">#{jugador.ranking} <small>{jugador.circuito} · Individuales</small></p>

              <p><strong>País:</strong> {jugador.pais}</p>

              <p>
                <strong>Edad:</strong> {calcularEdad(jugador.nacimiento)} años
              </p>

              <p><strong>Mano hábil:</strong> {jugador.mano}</p>
              <button className="perfil-button" type="button" onClick={() => setPerfilAbierto(jugador)}>Ver perfil</button>
            </div>

          </div>
        ))}
      </div>

      <RankingFAQ />

      <section className="h2h-panel" id="h2h" aria-labelledby="h2h-titulo">
        <div className="h2h-heading">
          <div><p className="h2h-eyebrow">CARA A CARA</p><h2 id="h2h-titulo">Head to Head</h2></div>
          <span className="h2h-tour">ATP TOUR · WTA TOUR</span>
        </div>

        <div className="h2h-selectors">
          <label>Jugador 1
            <select value={jugadorAId} onChange={(event) => {
              const id = event.currentTarget.value;
              setJugadorAId(id);
              if (id === jugadorBId) setJugadorBId(jugadorAId);
            }}>
              {jugadores.map((jugador) => <option key={jugador.id} value={jugador.id}>#{jugador.ranking} {jugador.circuito} · {jugador.nombre}</option>)}
            </select>
          </label>
          <span className="h2h-vs">VS</span>
          <label>Jugador 2
            <select value={jugadorBId} onChange={(event) => {
              const id = event.currentTarget.value;
              setJugadorBId(id);
              if (id === jugadorAId) setJugadorAId(jugadorBId);
            }}>
              {jugadores.map((jugador) => <option key={jugador.id} value={jugador.id}>#{jugador.ranking} {jugador.circuito} · {jugador.nombre}</option>)}
            </select>
          </label>
        </div>

        <div className="h2h-scoreboard">
          <div className="h2h-player">{jugadorA.imagen && <img src={jugadorA.imagen} alt="" />}<div><span>{jugadorA.circuito} · INDIVIDUALES</span><strong>{jugadorA.nombre}</strong><small className="h2h-ranking">Puesto #{jugadorA.ranking}</small>{jugadorA.imagen && jugadorA.foto && <small className="h2h-photo-credit">Foto: <a href={jugadorA.foto.fuente} target="_blank" rel="noreferrer">{jugadorA.foto.autor}</a> · {jugadorA.foto.licencia}</small>}</div></div>
          <div className="h2h-record"><strong>{victoriasA}</strong><span>Victorias</span><strong>{victoriasB}</strong></div>
          <div className="h2h-player h2h-player-right"><div><span>{jugadorB.circuito} · INDIVIDUALES</span><strong>{jugadorB.nombre}</strong><small className="h2h-ranking">Puesto #{jugadorB.ranking}</small>{jugadorB.imagen && jugadorB.foto && <small className="h2h-photo-credit">Foto: <a href={jugadorB.foto.fuente} target="_blank" rel="noreferrer">{jugadorB.foto.autor}</a> · {jugadorB.foto.licencia}</small>}</div>{jugadorB.imagen && <img src={jugadorB.imagen} alt="" />}</div>
        </div>

        {cargandoCaraACara ? (
          <p className="h2h-loading" role="status">Cargando enfrentamientos...</p>
        ) : errorCaraACara ? (
          <p className="h2h-error" role="alert">{errorCaraACara}</p>
        ) : caraACara?.matches.length ? (
          <div className="h2h-table-wrap">
            <table className="h2h-table">
              <thead><tr><th>Fecha</th><th>Torneo</th><th>Ronda</th><th>Superficie</th><th>Ganador</th><th>Resultado</th></tr></thead>
              <tbody>{caraACara.matches.map((partido) => <tr key={`${partido.date}-${partido.tournament}-${partido.round}`}>
                <td>{formatearFechaPartido(partido.date)}</td>
                <td>{partido.tournament}</td>
                <td>{partido.round}</td>
                <td>{partido.surface}</td>
                <td className="h2h-winner">{partido.winner ?? '—'}</td>
                <td>{partido.score}</td>
              </tr>)}</tbody>
            </table>
          </div>
        ) : (
          <p className="h2h-empty" role="status">Todavía no se enfrentaron</p>
        )}
      </section>

      <PlayerProfile jugador={perfilAbierto} onClose={() => setPerfilAbierto(null)} />

    </section>
  );
}

export default Jugadores;
