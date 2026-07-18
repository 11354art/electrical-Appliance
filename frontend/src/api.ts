import type { DatasetProfile, ErrorBody } from './types'

export class ApiError extends Error {
  readonly code: string
  readonly details: ErrorBody['details']

  constructor(body: ErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.code = body.code
    this.details = body.details
  }
}

export interface ProofQueryApi {
  createSession(): Promise<{ id: string }>
  uploadDataset(sessionId: string, file: File): Promise<DatasetProfile>
  deleteSession(sessionId: string): Promise<void>
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const fallback: ErrorBody = {
      code: 'NETWORK_ERROR',
      message: '请求未能完成，请稍后重试。',
      details: {},
    }
    const body = await response.json().catch(() => fallback)
    throw new ApiError(body as ErrorBody)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

export const proofQueryApi: ProofQueryApi = {
  async createSession() {
    return parseResponse<{ id: string }>(
      await fetch('/api/sessions', { method: 'POST' }),
    )
  },

  async uploadDataset(sessionId, file) {
    const body = new FormData()
    body.append('file', file)
    return parseResponse<DatasetProfile>(
      await fetch(`/api/sessions/${sessionId}/dataset`, {
        method: 'POST',
        body,
      }),
    )
  },

  async deleteSession(sessionId) {
    await parseResponse<void>(
      await fetch(`/api/sessions/${sessionId}`, { method: 'DELETE' }),
    )
  },
}
