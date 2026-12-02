import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Figures, Limit } from '../types'

const figures = atom({ plugin: 'usage-band', key: 'figures' } as const, null)

const PLANS: Record<string, string> = {
  claude_max: 'Max',
  claude_pro: 'Pro',
  claude_team: 'Team',
  claude_enterprise: 'Enterprise',
}

const WINDOWS: Record<string, string> = {
  five_hour: 'Cuota 5 h',
  seven_day: 'Cuota 7 días',
  spend_limit: 'Tope de gasto',
}

// 630000 -> "630 mil"; 1000000 -> "1 M"
function short(tokens: number): string {
  if (tokens >= 1_000_000) {
    return `${Math.round(tokens / 100_000) / 10} M`
  }

  return tokens >= 1000 ? `${Math.round(tokens / 1000)} mil` : `${tokens}`
}

// "claude-fable-5-2" -> "Fable 5.2". Un nombre con otra forma se muestra tal cual.
function modelName(id: string): string {
  const match = /^claude-([a-z]+)-(\d+)-(\d+)(?![\d])(.*)$/.exec(id)

  if (match === null) {
    return id
  }

  const [, family = '', major = '', minor = '', rest = ''] = match

  return `${family.charAt(0).toUpperCase()}${family.slice(1)} ${major}.${minor}${rest}`
}

function two(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

// "15:40" si se renueva hoy; "jue 15:40" si es otro día.
function resetText(iso: string | undefined, now: number): string {
  if (iso === undefined) {
    return ''
  }

  const at = new Date(iso)

  if (Number.isNaN(at.getTime())) {
    return ''
  }

  const time = `${two(at.getHours())}:${two(at.getMinutes())}`
  const isToday = new Date(now).toDateString() === at.toDateString()
  const day = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][at.getDay()]

  return `, se renueva ${isToday ? time : `${day} ${time}`}`
}

function contextText(f: Figures): string {
  if (f.tokens === undefined || f.percent === undefined) {
    return `Contexto: ${short(f.window)} disponibles`
  }

  const left = Math.max(0, f.window - f.tokens)

  return `Contexto: queda ${100 - f.percent}% (${short(left)} de ${short(f.window)})`
}

function limitText(limit: Limit, now: number): string {
  const name = WINDOWS[limit.kind] ?? limit.kind
  const left = Math.max(0, Math.round((100 - limit.percentUsed) * 10) / 10)

  return `${name}: queda ${left}%${resetText(limit.resetsAt, now)}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const usage = await $.session.usage()
    let plan: string | undefined

    try {
      const identity = await $.session.identity()
      const type = identity.organizationType

      plan = type === undefined ? undefined : (PLANS[type] ?? type)
    } catch {
      // El plan no siempre se puede leer: la franja lo omite.
    }

    const model = await $.session.model()

    await update($, figures, () => ({
      model,
      tokens: usage.context.tokens,
      window: usage.context.window,
      percent: usage.context.percent,
      limits: usage.rateLimits,
      plan,
    }))

    return result
  })

  on('session.measure', async ($, e, next) => {
    const model = await $.session.model()

    await update($, figures, previous => ({
      model,
      tokens: e.context.tokens,
      window: e.context.window,
      percent: e.context.percent,
      limits: e.rateLimits,
      plan: previous?.plan,
    }))

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const f = await read($, figures)

    if (e.props.hasSurvey || f === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const now = await $.clock.now()
    const parts = [
      `Modelo: ${modelName(f.model)}`,
      contextText(f),
      ...f.limits.map(limit => limitText(limit, now)),
      ...(f.plan === undefined ? [] : [`Plan: ${f.plan}`]),
    ]

    return (
      <Box>
        <Text dimColor>{parts.join('  |  ')}</Text>
      </Box>
    )
  })
}
