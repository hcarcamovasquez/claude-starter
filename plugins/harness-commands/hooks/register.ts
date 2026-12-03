import type { EngineInterface, Register } from 'claude-code'

const GUARD = '.claude/starter-guard.json'
const GUARD_LOCAL = '.claude/starter-guard.local.json'

// Las protecciones del arnés, con su nombre en simple y su nivel de fábrica.
export const PROTECTIONS: readonly (readonly [string, string, string])[] = [
  ['data-loss', 'Perder datos o trabajo', 'ask'],
  ['publish', 'Publicar o tocar producción', 'ask'],
  ['secrets', 'Exponer contraseñas o claves', 'deny'],
  ['spend', 'Gastar dinero', 'ask'],
  ['guard-config', 'Cambiar las protecciones', 'ask'],
  ['harness-files', 'Cambiar las reglas del arnés', 'ask'],
  ['checks', 'Guardar sin comprobar', 'ask'],
  ['main-branch', 'Guardar directo en la rama principal', 'ask'],
  ['agent-work', 'Cerrar con trabajo de agentes sin reunir', 'ask'],
  ['definition', 'Construir sin una definición aprobada', 'ask'],
  ['browser', 'Actuar en un sitio web', 'allow'],
]

const LEVELS: Record<string, string> = { allow: 'Apagada', ask: 'Pregunta', deny: 'Bloquea' }

type Guard = { rules?: Record<string, unknown>; checks?: unknown }
type Check = { name: string; command: string }

async function readText($: EngineInterface, path: string): Promise<string | undefined> {
  try {
    return await $.fs.read(path)
  } catch {
    return undefined
  }
}

async function readGuard($: EngineInterface, path: string): Promise<Guard | undefined> {
  const text = await readText($, path)

  if (text === undefined) {
    return undefined
  }

  try {
    const value: unknown = JSON.parse(text)

    return typeof value === 'object' && value !== null ? (value as Guard) : undefined
  } catch {
    return undefined
  }
}

function checksOf(guard: Guard | undefined): Check[] {
  const list = Array.isArray(guard?.checks) ? guard.checks : []

  return list.filter(
    (one): one is Check =>
      typeof one === 'object' && one !== null && typeof one.name === 'string' && typeof one.command === 'string',
  )
}

// Las líneas de la sección "Abiertas" del índice de incidencias.
export function openIssues(index: string): string[] {
  const lines = index.split(/\r?\n/)
  const start = lines.findIndex(line => /^##\s+Abiertas/i.test(line))

  if (start < 0) {
    return []
  }

  const rest = lines.slice(start + 1)
  const end = rest.findIndex(line => /^##\s/.test(line))

  return (end < 0 ? rest : rest.slice(0, end))
    .filter(line => /^\s*[-*]\s+/.test(line))
    .map(line =>
      line
        .replace(/^\s*[-*]\s+/, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .trim(),
    )
}

export function issuesText(index: string | undefined): string {
  if (index === undefined) {
    return 'Este proyecto no tiene base de incidencias (docs/issues/README.md).'
  }

  const open = openIssues(index)

  if (open.length === 0) {
    return 'No hay incidencias abiertas.'
  }

  return [`Incidencias abiertas: ${open.length}`, ...open.map(line => `  ${line}`)].join('\n')
}

export function protectionsText(project: Guard | undefined, local: Guard | undefined): string {
  if (project === undefined && local === undefined) {
    return 'Este proyecto no tiene protecciones del arnés configuradas (.claude/starter-guard.json).'
  }

  const rows = PROTECTIONS.map(([key, name, base]) => {
    const own = local?.rules?.[key]
    const shared = project?.rules?.[key]
    const level = typeof own === 'string' ? own : typeof shared === 'string' ? shared : base
    const where = typeof own === 'string' ? ' (Local: solo tú, solo aquí)' : ''

    return `  ${name}: ${LEVELS[level] ?? level}${where}`
  })

  return ['Protecciones:', ...rows].join('\n')
}

function ago(ms: number): string {
  const minutes = Math.round(ms / 60_000)

  if (minutes < 1) {
    return 'recién'
  }

  if (minutes < 60) {
    return `hace ${minutes} min`
  }

  const hours = Math.round(minutes / 60)

  return hours < 24 ? `hace ${hours} h` : `hace ${Math.round(hours / 24)} días`
}

export function checksText(checks: Check[], stamp: string, now: number): string {
  if (checks.length === 0) {
    return 'Este proyecto no tiene comprobaciones registradas.'
  }

  let last = 'Todavía no se han corrido.'

  try {
    const value = JSON.parse(stamp) as { time?: unknown; failed?: unknown }
    const failed = Array.isArray(value.failed) ? value.failed.map(String) : []

    if (typeof value.time === 'number') {
      last =
        failed.length === 0
          ? `Última vez: pasaron todas, ${ago(now - value.time)}.`
          : `Última vez: fallaron ${failed.join(', ')}, ${ago(now - value.time)}.`
    }
  } catch {
    // Sin resultado guardado: se dice que no se han corrido.
  }

  return [`Comprobaciones: ${checks.length}`, ...checks.map(one => `  ${one.name}: ${one.command}`), last].join('\n')
}

// El arnés guarda el último resultado fuera del proyecto, en una carpeta temporal
// con un nombre que depende de la ruta. Este programa corto lo ubica y lo lee.
const READ_STAMP =
  "const c=require('crypto'),p=require('path'),o=require('os'),f=require('fs');" +
  "const id=c.createHash('sha256').update(p.resolve(process.argv[1])).digest('hex').slice(0,16);" +
  "try{process.stdout.write(f.readFileSync(p.join(o.tmpdir(),'starter-checks-'+id+'.json'),'utf8'))}catch{}"

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'inc', description: 'Muestra las incidencias abiertas del proyecto' })
    await $.command.register({ name: 'prot', description: 'Muestra las protecciones del arnés y su nivel' })
    await $.command.register({ name: 'comp', description: 'Muestra las comprobaciones y su último resultado' })

    return next(e)
  })

  on('command.run', { command: 'inc' }, async $ => {
    const root = await $.session.root()

    return { text: issuesText(await readText($, `${root}/docs/issues/README.md`)), isTextDisplayOnly: true }
  })

  on('command.run', { command: 'prot' }, async $ => {
    const root = await $.session.root()
    const text = protectionsText(await readGuard($, `${root}/${GUARD}`), await readGuard($, `${root}/${GUARD_LOCAL}`))

    return { text, isTextDisplayOnly: true }
  })

  on('command.run', { command: 'comp' }, async $ => {
    const root = await $.session.root()
    const checks = [
      ...checksOf(await readGuard($, `${root}/${GUARD}`)),
      ...checksOf(await readGuard($, `${root}/${GUARD_LOCAL}`)),
    ]
    let stamp = ''

    if (checks.length > 0) {
      try {
        stamp = (await $.process.run(['node', '-e', READ_STAMP, root], { timeoutMs: 5000 })).stdout
      } catch {
        // Sin Node.js no se puede leer el último resultado.
      }
    }

    return { text: checksText(checks, stamp, await $.clock.now()), isTextDisplayOnly: true }
  })
}
