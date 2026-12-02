import app from '../StudyClub-main/server/app.js'

export default function handler(req, res) {
  if (req.query && req.query.__path) {
    const rawPath = Array.isArray(req.query.__path)
      ? req.query.__path.join('/')
      : String(req.query.__path)
    const url = new URL(req.url || '/', 'http://localhost')
    url.searchParams.delete('__path')
    const qs = url.searchParams.toString()
    req.url = `/api/${rawPath}${qs ? `?${qs}` : ''}`
  }
  return app(req, res)
}
