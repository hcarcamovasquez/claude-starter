import { expect, test } from 'claude-code/testing'

test('suena al terminar un trabajo largo, no uno corto, cancelado ni de un subagente', async ($, on) => {
  const played: string[] = []

  on('audio.play', (_, e) => {
    played.push('asset' in e.clip ? String(e.clip.asset) : 'otro')

    return { value: undefined }
  })
  on('turn.complete', () => ({ text: '', reason: 'answer' }))

  const turn = (durationMs: number, more: { isAborted?: boolean; agentId?: string } = {}) =>
    $.turn.complete({ answer: '', reason: 'answer', turnId: 't', durationMs, isAborted: false, ...more })

  await turn(5_000)
  await turn(45_000, { isAborted: true })
  await turn(45_000, { agentId: 'a1' })
  expect(played).toEqual([])

  await turn(45_000)
  expect(played).toEqual(['sounds/done.wav'])
})

test('suena cuando queda esperando una confirmación, sin repetirse seguido', async ($, on) => {
  const played: string[] = []
  let now = 100_000

  on('clock.now', () => ({ value: now }))
  on('audio.play', (_, e) => {
    played.push('asset' in e.clip ? String(e.clip.asset) : 'otro')

    return { value: undefined }
  })
  on('session.state', (_, e) => ({ status: e.status }))

  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'dialog open' })
  expect(played).toEqual([])

  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  now += 1_000
  await $.session.state({ status: 'waiting', waitingFor: 'input needed' })
  expect(played).toEqual(['sounds/waiting.wav'])

  now += 10_000
  await $.session.state({ status: 'waiting', waitingFor: 'input needed' })
  expect(played.length).toBe(2)
})
