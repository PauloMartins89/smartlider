import { create } from 'zustand'

export type Turno = 'manha' | 'tarde' | 'noite'

export interface TurnoAtivo {
  id:          string
  frente_id:   string
  frente_nome: string
  equipe_id:   string
  equipe_nome: string
  lider_nome:  string
  data:        string  // YYYY-MM-DD
  turno:       Turno
  status:      'aberto' | 'fechado'
}

interface LiderStore {
  turnoAtivo: TurnoAtivo | null
  workspaceId: string
  setTurnoAtivo: (turno: TurnoAtivo | null) => void
  setWorkspaceId: (id: string) => void
}

const useLiderStore = create<LiderStore>(set => ({
  turnoAtivo:  null,
  workspaceId: '00000000-0000-0000-0000-000000000001',
  setTurnoAtivo:  turno => set({ turnoAtivo: turno }),
  setWorkspaceId: id    => set({ workspaceId: id }),
}))

export default useLiderStore
