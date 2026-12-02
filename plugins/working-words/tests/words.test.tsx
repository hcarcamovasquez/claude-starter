import { expect, test } from 'claude-code/testing'

import { COLORS, DONE, WORKING, duration, pick } from '../hooks/register'

test('elige siempre la misma expresión para la misma palabra', () => {
  expect(pick(WORKING, 'Sauteing')).toBe(pick(WORKING, 'Sauteing'))
  expect(WORKING.includes(pick(WORKING, 'Baking'))).toBe(true)
  expect(DONE.includes(pick(DONE, 'Baked3000'))).toBe(true)
})

test('la duración se lee en español', () => {
  expect(duration(3000)).toBe('3 s')
  expect(duration(64000)).toBe('1 min 4 s')
  expect(duration(3_720_000)).toBe('1 h 2 min')
})

test('la palabra de trabajo se cambia y el resto se deja a Claude Code', async ($, on) => {
  let seen = ''

  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    if (e.component === 'Spinner') {
      seen = e.props.word
    }

    return <Text>original</Text>
  })

  const ui = await $.ui.mount({
    plugin: '*',
    component: 'Spinner',
    surface: 'terminal',
    props: { word: 'Sauteing', message: null, suffix: '…', mode: 'thinking' },
  })

  expect(seen).toBe(pick(WORKING, 'Sauteing'))
  await ui.unmount()
})

test('al terminar muestra una expresión con la duración', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>original</Text>
  })

  const ui = await $.ui.mount({
    plugin: '*',
    component: 'TurnDuration',
    surface: 'terminal',
    props: { word: 'Baked', durationMs: 64000 },
  })
  const phrase = await ui.find({ type: 'Text', text: /^(?! en )/ })

  expect(DONE.includes(phrase?.text ?? '')).toBe(true)
  expect(COLORS.includes(phrase?.props.color as (typeof COLORS)[number])).toBe(true)
  expect((await ui.find({ type: 'Text', text: /^ en / }))?.text).toBe(' en 1 min 4 s')
  await ui.unmount()
})

test('los colores de cierre se alternan y no cambian al redibujar', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>original</Text>
  })

  const colorOf = async (durationMs: number) => {
    const ui = await $.ui.mount({
      plugin: '*',
      component: 'TurnDuration',
      surface: 'terminal',
      props: { word: 'Baked', durationMs },
    })
    const color = (await ui.find({ type: 'Text', text: /^(?! en )/ }))?.props.color

    await ui.unmount()

    return color
  }

  const first = await colorOf(1000)
  const second = await colorOf(2000)

  expect(first).toBe(COLORS[0])
  expect(second).toBe(COLORS[1])
  expect(await colorOf(1000)).toBe(first)
  expect(await colorOf(3000)).toBe(COLORS[0])
})
