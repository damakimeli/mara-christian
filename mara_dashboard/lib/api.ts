
import { API_BASE } from './config'


export type ApiSuccess<T> = { success: true; data: T; meta?: unknown }
export type ApiErrorBody = { success: false; error: { message?: string; code?: string } }

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem('access')
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem('refresh')
}

export function clearAuthStorage() {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem('access')
  sessionStorage.removeItem('refresh')
  sessionStorage.removeItem('user')
  sessionStorage.removeItem('role')
  sessionStorage.removeItem('schoolId')
  sessionStorage.removeItem('schoolName')
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getAccessToken()
  const headers = new Headers(init.headers)
  const isForm = typeof FormData !== 'undefined' && init.body instanceof FormData
  if (!isForm && !headers.has('Content-Type') && init.body && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`
  const res = await fetch(url, { ...init, headers })
  if (res.status === 401 && typeof window !== 'undefined') {
    clearAuthStorage()
    window.location.replace('/')
    // Return a never-resolving promise to halt further code
    return new Promise(() => { })
  }
  return res
}


export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(path, init)
  if (res.status === 204) {
    return undefined as T
  }
  const json = (await res.json()) as ApiSuccess<T> | ApiErrorBody
  if (!res.ok) {
    const msg =
      'error' in json && json.error?.message
        ? json.error.message
        : res.statusText
    throw new Error(msg)
  }
  if ('success' in json && json.success === false) {
    throw new Error(json.error?.message || 'Request failed')
  }
  if ('success' in json && json.success === true) {
    return json.data
  }
  return json as T
}

/** Download binary export (Excel/PDF); does not parse JSON body. */
export async function apiDownload(path: string, filename: string) {
  const res = await apiFetch(path)
  if (!res.ok) {
    try {
      const j = await res.json()
      throw new Error(j.error?.message || res.statusText)
    } catch {
      throw new Error(res.statusText)
    }
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
