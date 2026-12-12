import { authFetch } from './api'

export interface HeadToHeadMatch {
  date: string
  tournament: string
  round: string
  surface: string
  winner: string | null
  score: string
}

export interface HeadToHeadResponse {
  winsA: number
  winsB: number
  matches: HeadToHeadMatch[]
}

export async function getHeadToHead(
  playerAId: string,
  playerBId: string,
): Promise<HeadToHeadResponse> {
  const query = new URLSearchParams({ playerA: playerAId, playerB: playerBId })
  const response = await authFetch(`/matches/h2h?${query}`)

  if (!response.ok) {
    throw new Error(`No se pudo cargar el cara a cara (${response.status})`)
  }

  return response.json() as Promise<HeadToHeadResponse>
}
