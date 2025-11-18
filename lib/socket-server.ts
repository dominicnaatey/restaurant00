export function getIO() {
  const io = (globalThis as any).__io__
  return io as import('socket.io').Server
}