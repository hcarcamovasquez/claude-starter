import type { SessionMeasureInput } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'usage-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 3,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 3 },
    view: {},
  },
} as const

const USAGE = {
  startedAt: 0,
  context: { tokens: 370_000, window: 1_000_000, percent: 37 },
  rateLimits: [{ kind: 'five_hour', percentUsed: 23.5, resetsAt: '2026-12-02T18:40:00Z' }],
}

test('la franja muestra modelo, contexto y cuota', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: USAGE }))
  on('session.model', () => ({ value: 'claude-fable-5-2' }))
  on('session.identity', () => ({ value: { kind: 'claude.ai', isVerified: false } }))
  on('clock.now', () => ({ value: Date.parse('2026-12-02T15:00:00Z') }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /Modelo/ }))?.text).toBe('Modelo: Fable 5.2')
  expect((await ui.find({ type: 'Text', text: /Contexto/ }))?.text).toBe('  |  Contexto: queda 63% (630 mil de 1 M)')
  expect((await ui.find({ type: 'Text', text: /Cuota 5 h: queda 76.5%/ })) !== undefined).toBe(true)
  expect(await ui.find({ type: 'Text', text: /Plan/ })).toBe(undefined)
  await ui.unmount()
})

test('si el plan se puede leer, se muestra', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: { ...USAGE, rateLimits: [] } }))
  on('session.model', () => ({ value: 'modelo-de-prueba' }))
  on('session.identity', () => ({ value: { kind: 'claude.ai', organizationType: 'claude_team', isVerified: false } }))
  on('clock.now', () => ({ value: 0 }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  // Un nombre de modelo con otra forma se muestra tal cual.
  expect((await ui.find({ type: 'Text', text: /Modelo/ }))?.text).toBe('Modelo: modelo-de-prueba')
  expect((await ui.find({ type: 'Text', text: /Plan/ }))?.text).toBe('  |  Plan: Team')
  expect(await ui.find({ type: 'Text', text: /Cuota/ })).toBe(undefined)
  await ui.unmount()
})

test('cuando queda poco, la parte se destaca y se avisa una sola vez', async ($, on) => {
  const toasts: string[] = []
  const low: SessionMeasureInput = {
    context: { tokens: 950_000, window: 1_000_000, percent: 95 },
    rateLimits: [{ kind: 'seven_day', percentUsed: 85 }],
    changed: ['context'],
  }

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: USAGE }))
  on('session.model', () => ({ value: 'claude-fable-5-2' }))
  on('session.identity', () => ({ value: { kind: 'claude.ai', isVerified: false } }))
  on('clock.now', () => ({ value: 0 }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))

    return { value: undefined }
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.session.measure(low)
  await $.session.measure(low)

  expect(toasts.length).toBe(1)
  expect(toasts[0]?.includes('Contexto: queda 5%')).toBe(true)

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  expect((await ui.find({ type: 'Text', text: /Contexto/ }))?.props.color).toBe('error')
  expect((await ui.find({ type: 'Text', text: /Cuota 7/ }))?.props.color).toBe('warning')
  expect((await ui.find({ type: 'Text', text: /Modelo/ }))?.props.color).toBe(undefined)
  await ui.unmount()
})
