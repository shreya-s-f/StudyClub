const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const TOKEN_STORAGE_KEY = 'studyclub_auth_token'

export function getAuthToken() {
  try {
    return typeof window !== 'undefined' && window.localStorage
      ? window.localStorage.getItem(TOKEN_STORAGE_KEY)
      : null
  } catch {
    return null
  }
}

export function setAuthToken(token) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY)
      }
    }
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getAuthToken()
  const requestHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    })
  } catch {
    throw new Error('Unable to reach the StudyClub server. Please check your connection and try again.')
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {}

  if (!response.ok) {
    const err = new Error(data.error || `Request failed with status ${response.status}`)
    err.status = response.status
    throw err
  }

  return data
}
