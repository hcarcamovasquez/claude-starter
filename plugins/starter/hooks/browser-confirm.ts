// Pregunta antes de cada acción que cambia algo en un sitio web, cuando la
// protección "browser" está en "Pregunta". El guard no puede hacerlo: Claude Code
// no respeta su pregunta en las herramientas de navegador.

import type { EngineInterface, Register } from 'claude-code'

import { browserLevel, browserWrite, describeAction } from '../scripts/browser-actions.mjs'

const GUARD = '.claude/starter-guard.json'
const GUARD_LOCAL = '.claude/starter-guard.local.json'

export const YES = 'Sí, hazlo'
export const YES_SESSION = 'Sí, y no preguntes más en esta sesión'
export const NO = 'No'

// Vale solo mientras dura la sesión; al recargar el arnés vuelve a preguntar.
let isTrustedForSession = false

async function readGuard($: EngineInterface, path: string): Promise<unknown> {
  try {
    return JSON.parse(await $.fs.read(path))
  } catch {
    return undefined
  }
}

export const register: Register = on => {
  on('tool.call', { tool: /^mcp__/ }, async ($, e, next) => {
    const input = e as unknown as Record<string, unknown>

    if (isTrustedForSession || !browserWrite(input.tool, input)) {
      return next(e)
    }

    const root = await $.session.root()
    const level = browserLevel(await readGuard($, `${root}/${GUARD}`), await readGuard($, `${root}/${GUARD_LOCAL}`))

    // "Apagada" deja pasar; "Bloquea" lo frena el guard, que sí puede.
    if (level !== 'ask') {
      return next(e)
    }

    const answer = await $.ui.ask(`¿Hago esto en el sitio? ${describeAction(input.tool, input)}`, {
      header: 'Sitio web',
      options: [YES, YES_SESSION, NO],
    })

    if (answer === YES_SESSION) {
      isTrustedForSession = true
    }

    return answer === YES || answer === YES_SESSION
      ? next(e)
      : { deny: 'Protección del arnés (Actuar en un sitio web): la persona no autorizó esta acción. No la repitas ni busques otro camino; pregunta qué prefiere.' }
  }).catch(($, e, next) =>
    next.called
      ? next(e)
      : { deny: 'Protección del arnés (Actuar en un sitio web): no se pudo preguntar a la persona, así que la acción no se hizo.' },
  )
}
