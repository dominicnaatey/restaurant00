import { useEffect, useMemo, useState } from 'react'
import { getSocket } from '../lib/socket-client'

export function useSocket(room?: string) {
  const socket = useMemo(() => getSocket(), [])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    function onConnect() { setConnected(true) }
    function onDisconnect() { setConnected(false) }
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    if (room) socket.emit('join', { room })
    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      if (room) socket.emit('leave', { room })
    }
  }, [socket, room])

  return { socket, connected }
}