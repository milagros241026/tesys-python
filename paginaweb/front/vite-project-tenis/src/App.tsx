import { LogOut, Trophy, Users, Sparkles } from 'lucide-react'
import Curiosidades from './components/curiosidades'
import Marcador from './components/Marcador'
import Reglas from './components/rules'
import TournamentGuide from './components/TournamentGuide'
import InternationalCups from './components/InternationalCups'
import ArgentinaTennis from './components/ArgentinaTennis'
import RisingStars from './components/RisingStars'
import Glossary from './components/Glossary'
import Jugadores from './data/players_list'
import AdminPlayers from './components/AdminPlayers'
import LoginForm from './login/LoginForm'
import { clearSession, isLoggedIn, logout, SESSION_CLEARED_EVENT } from './login/AuthFetch'
import { useEffect, useState } from 'react'
import './App.css'

function getStoredRoles(): string[] {
  const value = localStorage.getItem('roles')
  if (!value) return []

  try {
    const roles: unknown = JSON.parse(value)
    return Array.isArray(roles)
      ? roles.filter((role): role is string => typeof role === 'string')
      : []
  } catch {
    return []
  }
}

function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn)
  const [username, setUsername] = useState(localStorage.getItem('username') ?? 'Invitado')
  const [roles, setRoles] = useState<string[]>(getStoredRoles)
  const isAdmin = roles.includes('ADMIN')

  useEffect(() => {
    const handleSessionCleared = () => {
      setUsername('Invitado')
      setRoles([])
      setLoggedIn(false)
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'token' && event.newValue === null) {
        handleSessionCleared()
      } else if (event.key === 'roles') {
        setRoles(getStoredRoles())
      }
    }

    window.addEventListener(SESSION_CLEARED_EVENT, handleSessionCleared)
    window.addEventListener('storage', handleStorageChange)

    if (loggedIn) {
      const expiresAt = Number(localStorage.getItem('expiresAt'))
      const remainingTime = expiresAt - Date.now()

      if (!Number.isFinite(expiresAt) || remainingTime <= 0) {
        clearSession()
      } else {
        const timeoutId = window.setTimeout(clearSession, remainingTime)
        return () => {
          window.clearTimeout(timeoutId)
          window.removeEventListener(SESSION_CLEARED_EVENT, handleSessionCleared)
          window.removeEventListener('storage', handleStorageChange)
        }
      }
    } else if (localStorage.getItem('token') !== null) {
      clearSession()
    }

    return () => {
      window.removeEventListener(SESSION_CLEARED_EVENT, handleSessionCleared)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [loggedIn])

  const handleLoginSuccess = (loggedUsername: string, loggedRoles: string[]) => {
    setUsername(loggedUsername)
    setRoles(loggedRoles)
    setLoggedIn(true)
  }

  const handleLogout = () => {
    logout()
    setLoggedIn(false)
    setUsername('Invitado')
  }

  if (!loggedIn) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <section className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg">
          <LoginForm onLoginSuccess={handleLoginSuccess} />
        </section>
      </main>
    )
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Tenis Club, inicio">
          <span>Tenis<span className="brand-light">Club</span></span>
        </a>
        <nav className="main-nav" aria-label="Navegación principal">
          <a href="#inicio">Inicio</a>
          <a href="#reglas">Reglas</a>
          <a href="#curiosidades">Curiosidades</a>
          <a href="#torneos">Torneos</a>
          <a href="#argentina">Argentina</a>
          <a href="#glosario">Glosario</a>
          <a href="#jugadores">Jugadores</a>
          <a href="#marcador">Marcador</a>
          {isAdmin && <a href="#admin">Administrar</a>}
        </nav>
        <div className="profile-menu">
          <span className="avatar">{username.charAt(0).toUpperCase()}</span>
          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut size={17} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main id="inicio">
        <section className="welcome-hero">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={14} /> BIENVENIDO A TENIS CLUB</p>
            <h1>El tenis se vive<br />en cada detalle.</h1>
            <p className="hero-description">Explorá historias que inspiran y conocé a las figuras que hacen grande este deporte.</p>
            <a className="hero-link" href="#jugadores">Conocer jugadores <span aria-hidden="true">→</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="court-line court-line-one" />
            <div className="court-line court-line-two" />
            <div className="tennis-ball" />
            <span className="hero-art-caption">EL JUEGO<br />EMPIEZA ACÁ</span>
          </div>
        </section>

        <section className="dashboard-intro" aria-label="Explorá Tenis Club">
          <div><span className="intro-icon"><Sparkles size={18} /></span><div><strong>Una curiosidad nueva</strong><p>Descubrí lo inesperado del tenis</p></div></div>
          <div><span className="intro-icon"><Users size={18} /></span><div><strong>Grandes figuras</strong><p>Conocé a tus jugadores favoritos</p></div></div>
          <div><span className="intro-icon"><Trophy size={18} /></span><div><strong>Pasión por el juego</strong><p>Todo el mundo del tenis, en un lugar</p></div></div>
        </section>

        <section id="reglas" className="content-section rules-section" aria-labelledby="reglas-titulo">
          <div className="section-heading">
            <div><p className="eyebrow">APRENDE A JUGAR</p><h2 id="reglas-titulo">Reglas básicas del tenis</h2></div>
            <span className="section-number">EL JUEGO</span>
          </div>
          <Reglas />
        </section>

        <section id="curiosidades" className="content-section curiosity-section">
          <div className="section-heading">
            <div><p className="eyebrow">PARA LOS CURIOSOS</p><h2>Un dato para sorprenderte</h2></div>
            <span className="section-number">01 / 02</span>
          </div>
          <Curiosidades />
        </section>

        <TournamentGuide />
        <InternationalCups />
        <ArgentinaTennis />
        <RisingStars />
        <Glossary />

        <section id="jugadores" className="content-section players-section">
          <div className="section-heading">
            <div><p className="eyebrow">ENCUENTRA TU FAVORITO</p><h2>Las figuras de la cancha</h2></div>
            <span className="section-number">02 / 02</span>
          </div>
          <Jugadores />
        </section>

        <section id="marcador" className="content-section marcador-section" aria-labelledby="marcador-titulo">
          <div className="section-heading">
            <div><p className="eyebrow">SEGUÍ CADA PUNTO</p><h2 id="marcador-titulo">Marcador del partido</h2></div>
            <span className="section-number">EN VIVO</span>
          </div>
          <Marcador />
        </section>

        {isAdmin && (
          <section id="admin" className="content-section admin-section" aria-labelledby="admin-titulo">
            <div className="section-heading">
              <div><p className="eyebrow">GESTIÓN DEL SITIO</p><h2 id="admin-titulo">Administrar jugadores</h2></div>
              <span className="section-number">ADMIN</span>
            </div>
            <AdminPlayers />
          </section>
        )}
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#inicio"><span className="brand-mark"><Trophy size={16} /></span><span>Tenis<span className="brand-light">Club</span></span></a><span>Hecho para disfrutar cada punto.</span></footer>
    </div>
  )
}

export default App
