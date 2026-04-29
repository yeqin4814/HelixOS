/**
 * Shared types for the protocol store slices.
 */
import { StoreError } from '../store-error'

export interface MethodStep {
  id: string;
  agent: string;
  action: string;
  detail: string;
  timestamp: string;
  type: 'tool' | 'thought' | 'result' | 'error' | 'governance';
  source?: string;
}

export interface PICO {
  population: string
  intervention: string
  comparison: string
  outcome: string
}

export interface ProtocolVersion {
  id: string
  timestamp: string
  author: { id: string; name: string; type: 'human' | 'agent' }
  rationale: string
  pico: PICO
  title: string
  description: string
  status: ProtocolState['status']
}

export interface ProtocolState {
  id: string
  title: string
  description: string
  pico: PICO
  status: 'draft' | 'planning' | 'researching' | 'drafting' | 'reviewing' | 'refining' | 'completed' | 'locked'
  lastModified: string
  rationale: string
  groundingLinks: string[]
  tasks: { id: string; title: string; completed?: boolean }[]
  nexusSandboxId?: string
  nexusStatus?: 'idle' | 'provisioning' | 'ready' | 'failed'
  auditLogs: AuditLogEntry[]
  versions: ProtocolVersion[]
  methodsLog: MethodStep[]
  qualityScore: number
  refinementCount: number
  studyType?: 'interventional' | 'observational' | 'qualitative' | 'diagnostic' | 'systematic_review' | 'registry'
  methodology?: 'RCT' | 'Cohort' | 'Case-Control' | 'Cross-Sectional' | 'Focus-Group' | 'Meta-Analysis'
  irbReviewLevel?: 'exempt' | 'expedited' | 'full_board'
}

export interface AuditLogEntry {
  timestamp: string
  message: string
  type: 'info' | 'allow' | 'deny' | 'error'
}

export const initialPICO: PICO = {
  population: '',
  intervention: '',
  comparison: '',
  outcome: ''
}

/**
 * Shared base state that all slices can reference.
 */
export interface SharedProtocolState {
  activeProtocol: ProtocolState | null
  protocols: ProtocolState[]
  isLoading: boolean
  error: StoreError | null
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
}
