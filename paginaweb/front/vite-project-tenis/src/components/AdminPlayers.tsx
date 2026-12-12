import { useEffect, useState, type FormEvent } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, IconButton, InputLabel, MenuItem, Select, TextField } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import type { GridColDef } from '@mui/x-data-grid'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  createPlayer,
  deletePlayer,
  getPlayers,
  type Jugador,
  type PlayerWriteRequest,
  updatePlayer,
} from '../services/players'

interface PlayerDraft {
  name: string
  country: string
  birthDate: string
  hand: string
  ranking: string
  circuit: '' | 'ATP' | 'WTA'
  imageUrl: string
  photoAuthor: string
  photoLicense: string
  photoSource: string
  description: string
}

type PlayerDraftField = keyof PlayerDraft

const emptyDraft: PlayerDraft = {
  name: '',
  country: '',
  birthDate: '',
  hand: '',
  ranking: '',
  circuit: '',
  imageUrl: '',
  photoAuthor: '',
  photoLicense: '',
  photoSource: '',
  description: '',
}

function draftFromPlayer(player: Jugador): PlayerDraft {
  return {
    name: player.nombre,
    country: player.pais,
    birthDate: player.nacimiento,
    hand: player.mano,
    ranking: String(player.ranking),
    circuit: player.circuito,
    imageUrl: player.imagen ?? '',
    photoAuthor: player.autorFoto ?? '',
    photoLicense: player.licenciaFoto ?? '',
    photoSource: player.fuenteFoto ?? '',
    description: player.descripcion ?? '',
  }
}

function validateDraft(draft: PlayerDraft): Partial<Record<PlayerDraftField, string>> {
  const errors: Partial<Record<PlayerDraftField, string>> = {}
  if (!draft.name.trim()) errors.name = 'El nombre es obligatorio'
  if (!draft.country.trim()) errors.country = 'El país es obligatorio'
  if (!draft.birthDate) errors.birthDate = 'La fecha de nacimiento es obligatoria'
  if (!draft.hand.trim()) errors.hand = 'La mano hábil es obligatoria'
  if (!draft.circuit) errors.circuit = 'El circuito es obligatorio'

  const ranking = Number(draft.ranking)
  if (!draft.ranking.trim() || !Number.isInteger(ranking) || ranking < 1) {
    errors.ranking = 'El ranking debe ser un número entero mayor que cero'
  }
  return errors
}

function toRequest(draft: PlayerDraft): PlayerWriteRequest {
  const optionalValue = (value: string) => value.trim() || null
  return {
    name: draft.name.trim(),
    country: draft.country.trim(),
    birthDate: draft.birthDate,
    hand: draft.hand.trim(),
    ranking: Number(draft.ranking),
    circuit: draft.circuit as 'ATP' | 'WTA',
    imageUrl: optionalValue(draft.imageUrl),
    photoAuthor: optionalValue(draft.photoAuthor),
    photoLicense: optionalValue(draft.photoLicense),
    photoSource: optionalValue(draft.photoSource),
    description: optionalValue(draft.description),
  }
}

export default function AdminPlayers() {
  const [players, setPlayers] = useState<Jugador[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [editingPlayer, setEditingPlayer] = useState<Jugador | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [draft, setDraft] = useState<PlayerDraft>(emptyDraft)
  const [validationErrors, setValidationErrors] = useState<Partial<Record<PlayerDraftField, string>>>({})
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)
  const [playerToDelete, setPlayerToDelete] = useState<Jugador | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    getPlayers()
      .then((loadedPlayers) => {
        if (active) setPlayers(loadedPlayers)
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar los jugadores')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const openCreateDialog = () => {
    setEditingPlayer(null)
    setDraft({ ...emptyDraft })
    setValidationErrors({})
    setSaveError('')
    setEditorOpen(true)
  }

  const openEditDialog = (player: Jugador) => {
    setEditingPlayer(player)
    setDraft(draftFromPlayer(player))
    setValidationErrors({})
    setSaveError('')
    setEditorOpen(true)
  }

  const closeEditor = () => {
    if (saving) return
    setEditorOpen(false)
  }

  const updateDraft = <Field extends PlayerDraftField>(field: Field, value: PlayerDraft[Field]) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setValidationErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateDraft(draft)
    setValidationErrors(errors)
    setSaveError('')
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      const request = toRequest(draft)
      const savedPlayer = editingPlayer
        ? await updatePlayer(editingPlayer.id, request)
        : await createPlayer(request)
      setPlayers((current) => editingPlayer
        ? current.map((player) => player.id === savedPlayer.id ? savedPlayer : player)
        : [...current, savedPlayer])
      setEditorOpen(false)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'No se pudo guardar el jugador')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!playerToDelete) return
    setDeleting(true)
    setDeleteError('')
    try {
      await deletePlayer(playerToDelete.id)
      setPlayers((current) => current.filter((player) => player.id !== playerToDelete.id))
      setPlayerToDelete(null)
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'No se pudo borrar el jugador')
    } finally {
      setDeleting(false)
    }
  }

  const columns: GridColDef<Jugador>[] = [
    { field: 'nombre', headerName: 'Nombre', minWidth: 170, flex: 1 },
    { field: 'pais', headerName: 'País', minWidth: 130, flex: 0.8 },
    { field: 'circuito', headerName: 'Circuito', width: 100 },
    { field: 'ranking', headerName: 'Ranking', type: 'number', width: 100 },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <div className="admin-row-actions">
          <IconButton aria-label={`Editar ${row.nombre}`} onClick={() => openEditDialog(row)} size="small">
            <Pencil size={17} />
          </IconButton>
          <IconButton
            aria-label={`Borrar ${row.nombre}`}
            onClick={() => {
              setDeleteError('')
              setPlayerToDelete(row)
            }}
            size="small"
          >
            <Trash2 size={17} />
          </IconButton>
        </div>
      ),
    },
  ]

  return (
    <div className="admin-players">
      <div className="admin-toolbar">
        <p>Creá, editá o eliminá jugadores de la base de datos.</p>
        <Button variant="contained" startIcon={<Plus size={17} />} onClick={openCreateDialog}>
          Agregar jugador
        </Button>
      </div>

      {loadError && (
        <Alert
          severity="error"
          action={(
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                setLoading(true)
                setLoadError('')
                setReloadKey((key) => key + 1)
              }}
            >
              Reintentar
            </Button>
          )}
        >
          {loadError}
        </Alert>
      )}

      <div className="admin-grid">
        <DataGrid
          rows={players}
          columns={columns}
          getRowId={(row) => row.id}
          loading={loading}
          autoHeight
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 25]}
          initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
          localeText={{
            noRowsLabel: 'No hay jugadores para mostrar',
            footerRowSelected: (count) => `${count} seleccionado(s)`,
          }}
        />
      </div>

      <Dialog open={editorOpen} onClose={closeEditor} fullWidth maxWidth="sm">
        <form onSubmit={handleSave} noValidate>
          <DialogTitle>{editingPlayer ? 'Editar jugador' : 'Agregar jugador'}</DialogTitle>
          <DialogContent className="admin-form">
            {saveError && <Alert severity="error">{saveError}</Alert>}
            <TextField
              label="Nombre"
              value={draft.name}
              onChange={(event) => updateDraft('name', event.target.value)}
              required
              error={Boolean(validationErrors.name)}
              helperText={validationErrors.name}
              fullWidth
            />
            <TextField
              label="País"
              value={draft.country}
              onChange={(event) => updateDraft('country', event.target.value)}
              required
              error={Boolean(validationErrors.country)}
              helperText={validationErrors.country}
              fullWidth
            />
            <TextField
              label="Fecha de nacimiento"
              type="date"
              value={draft.birthDate}
              onChange={(event) => updateDraft('birthDate', event.target.value)}
              required
              error={Boolean(validationErrors.birthDate)}
              helperText={validationErrors.birthDate}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="Mano hábil"
              value={draft.hand}
              onChange={(event) => updateDraft('hand', event.target.value)}
              required
              error={Boolean(validationErrors.hand)}
              helperText={validationErrors.hand}
              fullWidth
            />
            <TextField
              label="Ranking"
              type="number"
              value={draft.ranking}
              onChange={(event) => updateDraft('ranking', event.target.value)}
              required
              error={Boolean(validationErrors.ranking)}
              helperText={validationErrors.ranking}
              slotProps={{ htmlInput: { min: 1, step: 1 } }}
              fullWidth
            />
            <FormControl required error={Boolean(validationErrors.circuit)} fullWidth>
              <InputLabel id="admin-circuit-label">Circuito</InputLabel>
              <Select
                labelId="admin-circuit-label"
                label="Circuito"
                value={draft.circuit}
                onChange={(event) => updateDraft('circuit', event.target.value as PlayerDraft['circuit'])}
              >
                <MenuItem value="ATP">ATP</MenuItem>
                <MenuItem value="WTA">WTA</MenuItem>
              </Select>
              {validationErrors.circuit && <p className="admin-field-error">{validationErrors.circuit}</p>}
            </FormControl>
            <TextField label="URL de imagen" value={draft.imageUrl} onChange={(event) => updateDraft('imageUrl', event.target.value)} fullWidth />
            <TextField label="Autor de la foto" value={draft.photoAuthor} onChange={(event) => updateDraft('photoAuthor', event.target.value)} fullWidth />
            <TextField label="Licencia de la foto" value={draft.photoLicense} onChange={(event) => updateDraft('photoLicense', event.target.value)} fullWidth />
            <TextField label="Fuente de la foto" value={draft.photoSource} onChange={(event) => updateDraft('photoSource', event.target.value)} fullWidth />
            <TextField
              label="Descripción"
              value={draft.description}
              onChange={(event) => updateDraft('description', event.target.value)}
              multiline
              minRows={2}
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeEditor} disabled={saving}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={playerToDelete !== null}
        onClose={() => {
          if (!deleting) {
            setPlayerToDelete(null)
            setDeleteError('')
          }
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>¿Borrar jugador?</DialogTitle>
        <DialogContent>
          {deleteError && <Alert severity="error">{deleteError}</Alert>}
          <p>Se eliminará a {playerToDelete?.nombre}. Esta acción no se puede deshacer.</p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlayerToDelete(null)} disabled={deleting}>Cancelar</Button>
          <Button onClick={() => void handleDelete()} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Borrando…' : 'Borrar'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}
