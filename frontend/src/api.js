// Satu pintu untuk semua request ke backend.
// Semua halaman memanggil: api('GET', '/reports?page=1')
// Path dan bentuk respons mengikuti dokumentasi/ROUTES.md.
import { PAKAI_MOCK } from './config'
import { mockRequest } from './mock'
import { ApiError } from './apiError'

let csrfToken = null

async function ambilCsrf() {
  if (!csrfToken) {
    const res = await fetch('/api/csrf', { credentials: 'include' })
    csrfToken = (await res.json()).data.token
  }
  return csrfToken
}

async function requestAsli(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  if (method !== 'GET') headers['X-CSRF-Token'] = await ambilCsrf()

  const res = await fetch('/api' + path, {
    method,
    headers,
    credentials: 'include', // kirim cookie sesi
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = res.status === 204 ? {} : await res.json().catch(() => ({}))
  if (!res.ok) {
    const e = json.error || {}
    throw new ApiError(res.status, e.message || 'Terjadi kesalahan.', e.fields)
  }
  return json
}

export function api(method, path, body) {
  return PAKAI_MOCK ? mockRequest(method, path, body) : requestAsli(method, path, body)
}
