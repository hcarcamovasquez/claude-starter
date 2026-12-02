import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'usage-band',
  component: 'AbovePrompt',
  props: { hasSurvey: false, bodyColumns: 120 },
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
  on('session.identity', () => ({ value: { kind: 'claude.ai' } }))
  on('clock.now', () => ({ value: Date.parse('2026-12-02T15:00:00Z') }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const line = (await ui.find({ type: 'Text', text: /Modelo/ }))?.text ?? ''

  expect(line.includes('Modelo: Fable 5.2  |')).toBe(true)
  expect(line.includes('Contexto: queda 63% (630 mil de 1 M)')).toBe(true)
  expect(line.includes('Cuota 5 h: queda 76.5%')).toBe(true)
  expect(line.includes('Plan')).toBe(false)
  await ui.unmount()
})

test('si el plan se puede leer, se muestra', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: { ...USAGE, rateLimits: [] } }))
  on('session.model', () => ({ value: 'modelo-de-prueba' }))
  on('session.identity', () => ({ value: { kind: 'claude.ai', organizationType: 'claude_team' } }))
  on('clock.now', () => ({ value: 0 }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const line = (await ui.find({ type: 'Text', text: /Modelo/ }))?.text ?? ''

  expect(line.includes('Modelo: modelo-de-prueba')).toBe(true) // un nombre con otra forma se muestra tal cual
  expect(line.includes('Plan: Team')).toBe(true)
  expect(line.includes('Cuota')).toBe(false)
  await ui.unmount()
})
