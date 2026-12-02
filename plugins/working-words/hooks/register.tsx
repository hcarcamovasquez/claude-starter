import type { Register } from 'claude-code'

// Lo que se muestra mientras Claude Code trabaja.
export const WORKING = [
  'Cachando',
  'Cachando la onda',
  'Craneando',
  'Maquinando',
  'Camellando',
  'Apañando',
  'Sapeando',
  'Copuchando',
  'Luqueando',
  'Achuntándole',
  'Enchulando el código',
  'Pituteando',
  'Haciendo la pega',
  'Haciendo la movida',
  'Haciendo malabares',
  'Haciendo una vaca',
  'Poniéndole pino',
  'Poniéndose las pilas',
  'Arremangándose',
  'Dándole no más',
  'Dándole como caja',
  'Dándole vueltas al asunto',
  'Echándole pa delante',
  'Echando una miradita',
  'Viendo qué onda',
  'Sacando cuentas',
  'Sacándole el jugo',
  'Afinando el lápiz',
  'Tirando líneas',
  'Tirando la talla',
  'Pasando el dato',
  'Agarrando vuelo',
  'Metiéndole mano al código',
  'Dejándolo piola',
  'Dejándolo tiqui taca',
  'Parando la olla',
  'Remando pal mismo lado',
  'Buscándole la quinta pata al gato',
  'Cocinando a fuego lento',
  'Poniendo la tetera',
  'Prendiendo la parrilla',
  'Armando el asado',
  'Friendo las sopaipillas',
  'Amasando el pan',
  'Calentando la marraqueta',
  'Preparando el completo',
  'Revolviendo el pebre',
  'Picando la cebolla',
  'Pelando el choclo',
  'Haciendo la cazuela',
  'Sirviendo el mote con huesillo',
  'Batiendo el pisco sour',
  'Calando la sandía',
  'Tomando once',
  'Esperando la micro',
  'Tomando la micro',
  'Subiendo el cerro',
  'Bajando a Valpo',
  'Cruzando la cordillera',
  'Jugando una pichanga',
  'Elevando el volantín',
  'Bailando cueca',
  'Zapateando',
]

// Lo que se muestra al terminar, seguido de cuánto demoró.
export const DONE = [
  'Listo el pollo',
  'Pega lista',
  'Tarea hecha',
  'Misión cumplida',
  'Despachado',
  'Servido',
  'Achuntamos',
  'Salió redondo',
  'Pan comido',
  'Estamos listos',
  'Listo, al tiro',
  'Ya po, listo',
  'Chao pescao',
  'Quedó filete',
  'Quedó tiqui taca',
  'Quedó bacán',
  'Quedó impeque',
  'Quedó al callo',
  'Quedó joya',
  'Quedó de lujo',
  'Quedó como avión',
  'Quedó mundial',
  'Quedó piola',
  'Quedó flor',
  'Quedó pintado',
]

// Los colores de la línea de cierre: rojo y azul, los de la bandera. El blanco
// queda fuera porque se confunde con el texto normal.
export const COLORS = ['#E5484D', '#5B8DEF'] as const

// Elige siempre la misma expresión para la misma palabra original, así no
// cambia en cada redibujo y sí cambia cuando Claude Code cambia la suya.
export function pick(list: readonly string[], seed: string): string {
  let hash = 0

  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }

  return list[hash % list.length] ?? seed
}

// 3000 -> "3 s"; 64000 -> "1 min 4 s"
export function duration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours} h ${minutes % 60} min`
  }

  return minutes > 0 ? `${minutes} min ${seconds % 60} s` : `${seconds} s`
}

export const register: Register = on => {
  // El color de cada línea de cierre se reparte por turnos, para que se alternen
  // de verdad. Se recuerda por línea, así un redibujo no le cambia el color.
  const given = new Map<string, string>()

  on('ui.render', { component: 'Spinner' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, word: pick(WORKING, e.props.word) } }),
  )

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) => {
    // Mientras espera a otros agentes, o en la vista detallada, se deja la
    // línea original, que trae información que esta no muestra.
    if (e.props.waitingFor !== undefined || e.props.isExpanded === true) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    const line = `${e.props.word}${e.props.durationMs}`
    const phrase = pick(DONE, line)
    let color = given.get(line)

    if (color === undefined) {
      color = COLORS[given.size % COLORS.length] ?? 'text'
      given.set(line, color)
    }

    return (
      <Box>
        <Text color={color} bold>
          {phrase}
        </Text>
        <Text dimColor> en {duration(e.props.durationMs)}</Text>
      </Box>
    )
  })
}
