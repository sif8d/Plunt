import type { Socket } from "socket.io-client"

type RealtimeHandler = (payload: any) => void

let socket: Socket | null = null
const listeners = new Map<string, Set<RealtimeHandler>>()

export const registerRealtimeSocket = (nextSocket: Socket | null): void => {
  socket = nextSocket
}

export const getRealtimeSocket = (): Socket | null => socket

export const subscribeRealtime = (
  event: string,
  handler: RealtimeHandler
): (() => void) => {
  const handlers = listeners.get(event) ?? new Set<RealtimeHandler>()
  handlers.add(handler)
  listeners.set(event, handlers)

  return () => {
    handlers.delete(handler)
    if (handlers.size === 0) {
      listeners.delete(event)
    }
  }
}

export const dispatchRealtimeEvent = (event: string, payload: unknown): void => {
  const handlers = listeners.get(event)
  if (!handlers) return

  handlers.forEach(handler => {
    try {
      handler(payload)
    } catch (error) {
      console.error(`[realtime] listener failed for ${event}:`, error)
    }
  })
}

export const emitRealtime = (event: string, payload?: unknown): void => {
  socket?.emit(event, payload)
}
