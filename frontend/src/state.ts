import type { DatasetProfile } from './types'

export type MobileSection = 'dataset' | 'analysis' | 'evidence'

interface BaseState {
  activeSection: MobileSection
}

export type WorkspaceState =
  | (BaseState & { status: 'booting' })
  | (BaseState & { status: 'empty'; sessionId: string })
  | (BaseState & {
      status: 'uploading'
      sessionId: string
      filename: string
    })
  | (BaseState & {
      status: 'ready'
      sessionId: string
      profile: DatasetProfile
    })
  | (BaseState & {
      status: 'failed'
      sessionId: string | null
      message: string
    })

export type WorkspaceAction =
  | { type: 'boot' }
  | { type: 'session-created'; sessionId: string }
  | { type: 'upload-started'; filename: string }
  | { type: 'upload-succeeded'; profile: DatasetProfile }
  | { type: 'failed'; message: string }
  | { type: 'section-selected'; section: MobileSection }

export const initialState: WorkspaceState = {
  status: 'booting',
  activeSection: 'analysis',
}

export function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction,
): WorkspaceState {
  switch (action.type) {
    case 'boot':
      return { status: 'booting', activeSection: 'analysis' }
    case 'session-created':
      return {
        status: 'empty',
        sessionId: action.sessionId,
        activeSection: 'analysis',
      }
    case 'upload-started':
      if (state.status !== 'empty') return state
      return {
        status: 'uploading',
        sessionId: state.sessionId,
        filename: action.filename,
        activeSection: state.activeSection,
      }
    case 'upload-succeeded':
      if (state.status !== 'uploading') return state
      return {
        status: 'ready',
        sessionId: state.sessionId,
        profile: action.profile,
        activeSection: 'analysis',
      }
    case 'failed':
      return {
        status: 'failed',
        sessionId: 'sessionId' in state ? state.sessionId : null,
        message: action.message,
        activeSection: state.activeSection,
      }
    case 'section-selected':
      return { ...state, activeSection: action.section }
  }
}
