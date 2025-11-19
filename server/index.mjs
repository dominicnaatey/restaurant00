import { createServer } from 'http'
import os from 'os'
import next from 'next'
import { Server as IOServer } from 'socket.io'

const dev = process.env.NODE_ENV !== 'production'
const port = process.env.PORT || 3000
const app = next({ dev })
const handle = app.getRequestHandler()

await app.prepare()

const server = createServer(async (req, res) => {
  await handle(req, res)
})

const io = new IOServer(server, {
  path: '/socket.io',
  cors: { origin: '*', methods: ['GET', 'POST'] }
})

globalThis.__io__ = io

io.on('connection', (socket) => {
  socket.on('join', ({ room }) => { if (room) socket.join(room) })
  socket.on('leave', ({ room }) => { if (room) socket.leave(room) })
  socket.on('disconnect', () => {})
})

function getLANAddress() {
  const nets = os.networkInterfaces()
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net && net.family === 'IPv4' && !net.internal) return net.address
    }
  }
  return null
}

server.listen(port, '0.0.0.0', () => {
  const lan = getLANAddress()
  const local = `http://localhost:${port}`
  const lanUrl = lan ? `http://${lan}:${port}` : null
  console.log(`RestaurantX dev server on ${local}${lanUrl ? `\nLAN: ${lanUrl}` : ''}`)
})