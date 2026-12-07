import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverDir = fileURLToPath(new URL('.', import.meta.url))
const projectDir = normalize(join(serverDir, '..'))
const distDir = join(projectDir, 'dist')
const port = Number(process.env.PULSEOPS_PORT || 4319)
const startedAt = new Date()
const clients = new Set()

const rules = [
  { id: 'missing-owner', severity: 'critical', description: 'Owner must not be blank' },
  { id: 'blocked-record', severity: 'critical', description: 'Blocked records require escalation' },
  { id: 'overdue-record', severity: 'high', description: 'Incomplete records past their due date' },
  { id: 'stale-record', severity: 'high', description: 'No update for seven or more days' },
  { id: 'high-value', severity: 'medium', description: 'Incomplete value at least $25,000' },
]

const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
}

function json(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(payload))
}

function serveFile(response, requestedPath) {
  const safePath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, '')
  let filePath = join(distDir, safePath === '/' ? 'index.html' : safePath)
  if (!filePath.startsWith(distDir) || !existsSync(filePath) || statSync(filePath).isDirectory()) filePath = join(distDir, 'index.html')
  response.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] || 'application/octet-stream' })
  createReadStream(filePath).pipe(response)
}

const server = createServer((request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)
  if (url.pathname === '/api/health') return json(response, 200, {
    status: 'operational', service: 'pulseops-api', version: '1.0.0', startedAt: startedAt.toISOString(),
    uptimeSeconds: Math.floor(process.uptime()), rulesLoaded: rules.length,
  })
  if (url.pathname === '/api/rules') return json(response, 200, { rules })
  if (url.pathname === '/api/events') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
    response.write(`event: connected\ndata: ${JSON.stringify({ time: new Date().toISOString(), status: 'live' })}\n\n`)
    clients.add(response); request.on('close', () => clients.delete(response)); return
  }
  if (!existsSync(distDir)) return json(response, 503, { error: 'Production build not found', recovery: 'Run npm run build first' })
  serveFile(response, decodeURIComponent(url.pathname))
})

const heartbeat = setInterval(() => {
  const data = JSON.stringify({ time: new Date().toISOString(), status: 'live', connectedClients: clients.size })
  for (const client of clients) client.write(`event: heartbeat\ndata: ${data}\n\n`)
}, 5000)

server.listen(port, '0.0.0.0', () => console.log(`PulseOps running at http://localhost:${port}`))
server.on('close', () => clearInterval(heartbeat))
