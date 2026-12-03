import type { Register } from 'claude-code'

// Un trabajo que dura más que esto suena al terminar.
export const LONG_MS = 30_000
// Entre dos sonidos de espera pasa al menos este tiempo.
export const WAIT_GAP_MS = 5_000

export const register: Register = on => {
  let lastWait = 0

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)

    // Solo cuenta la conversación principal, no los subagentes, y no un trabajo
    // que la persona canceló.
    if (e.agentId === undefined && !e.isAborted && e.durationMs >= LONG_MS) {
      // Si el sonido no se puede tocar, el trabajo sigue igual.
      void $.audio.play({ asset: 'sounds/done.wav' }).catch(() => undefined)
    }

    return result
  })

  on('session.state', async ($, e, next) => {
    const asks = e.waitingFor === 'permission prompt' || e.waitingFor === 'input needed'

    if (e.status === 'waiting' && asks) {
      const now = await $.clock.now()

      if (now - lastWait >= WAIT_GAP_MS) {
        lastWait = now
        void $.audio.play({ asset: 'sounds/waiting.wav' }).catch(() => undefined)
      }
    }

    return next(e)
  })
}
