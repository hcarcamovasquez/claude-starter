import { expect, test } from 'claude-code/testing'

import { checksText, issuesText, openIssues, protectionsText } from '../hooks/register'

const INDEX = `# Incidencias

## Abiertas

- [0001 Agregar sonido al juego](0001-add-sound.md): requerimiento, baja
- [0003 Arreglar el puntaje](0003-score.md): error, alta

## Cerradas

- [0002 Pedir una contraseña](0002-password-screen.md): requerimiento, media
`

test('incidencias: solo las abiertas, sin los enlaces', () => {
  expect(openIssues(INDEX)).toEqual([
    '0001 Agregar sonido al juego: requerimiento, baja',
    '0003 Arreglar el puntaje: error, alta',
  ])
  expect(issuesText(INDEX).startsWith('Incidencias abiertas: 2')).toBe(true)
  expect(issuesText(undefined).includes('no tiene base de incidencias')).toBe(true)
  expect(issuesText('# Incidencias\n\n## Abiertas\n\n## Cerradas\n')).toBe('No hay incidencias abiertas.')
})

test('protecciones: nivel de fábrica, del proyecto y local', () => {
  expect(protectionsText(undefined, undefined).includes('no tiene protecciones')).toBe(true)

  const text = protectionsText({ rules: { publish: 'deny' } }, { rules: { 'harness-files': 'allow' } })

  expect(text.includes('Publicar o tocar producción: Bloquea')).toBe(true)
  expect(text.includes('Cambiar las reglas del arnés: Apagada (Local: solo tú, solo aquí)')).toBe(true)
  expect(text.includes('Exponer contraseñas o claves: Bloquea')).toBe(true)
  expect(text.includes('Perder datos o trabajo: Pregunta')).toBe(true)
})

test('comprobaciones: lista y último resultado', () => {
  const checks = [{ name: 'Compila', command: 'pnpm build' }]
  const now = 10 * 60_000

  expect(checksText([], '', now)).toBe('Este proyecto no tiene comprobaciones registradas.')
  expect(checksText(checks, '', now).endsWith('Todavía no se han corrido.')).toBe(true)
  expect(checksText(checks, JSON.stringify({ time: now - 5 * 60_000, failed: [] }), now).endsWith('Última vez: pasaron todas, hace 5 min.')).toBe(true)
  expect(checksText(checks, JSON.stringify({ time: now, failed: ['Compila'] }), now).endsWith('Última vez: fallaron Compila, recién.')).toBe(true)
})

test('los tres comandos se registran y responden desde los archivos del proyecto', async ($, on) => {
  const names: string[] = []

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => {
    names.push(e.name)

    return { value: { command: e.name } }
  })
  on('session.root', () => ({ value: '/proyecto' }))
  on('clock.now', () => ({ value: 0 }))
  on('fs.read', (_, e) => {
    if (e.path === '/proyecto/docs/issues/README.md') {
      return { value: INDEX }
    }

    throw new Error('no existe')
  })

  await $.session.start({ cwd: '/proyecto', surface: 'terminal', isInteractive: true })
  expect(names).toEqual(['inc', 'prot', 'comp'])

  const issues = await $.command.run({ command: 'inc', args: '' })
  expect(issues.text?.startsWith('Incidencias abiertas: 2')).toBe(true)

  const protections = await $.command.run({ command: 'prot', args: '' })
  expect(protections.text?.includes('no tiene protecciones')).toBe(true)

  const checks = await $.command.run({ command: 'comp', args: '' })
  expect(checks.text).toBe('Este proyecto no tiene comprobaciones registradas.')
})
