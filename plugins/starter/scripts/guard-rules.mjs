// Reglas del guard. Funciones puras: reciben la acción y devuelven una decisión.
// No leen archivos ni ejecutan nada; eso lo hace guard.mjs.

import { browserWrite } from './browser-actions.mjs';

// Nivel Proyecto: compartido, queda en el control de versiones.
export const CONFIG_FILE = '.claude/starter-guard.json';
// Nivel Local: solo para la persona en este proyecto, fuera del control de versiones.
export const LOCAL_CONFIG_FILE = '.claude/starter-guard.local.json';
// Registro de la definición del proyecto: qué se va a construir y si la persona
// ya lo aprobó. { "status": "pending" | "approved", "depth": "...", "date": "..." }
export const DEFINITION_FILE = '.claude/starter-definition.json';

const LEVELS = ['allow', 'ask', 'deny'];

export const DEFAULT_CONFIG = {
  rules: {
    'data-loss': 'ask',
    publish: 'ask',
    secrets: 'deny',
    spend: 'ask',
    'guard-config': 'ask',
    'harness-files': 'ask',
    checks: 'ask',
    // Apagada por defecto. El guard solo puede bloquear ("deny"): Claude Code no
    // respeta su "ask" en las herramientas de navegador (probado). La pregunta la
    // hace el mod hooks/browser-confirm.ts.
    browser: 'allow',
    // Solo actúa si el proyecto declara ramas protegidas en protectedBranches.
    'main-branch': 'ask',
    // Solo actúa si hay ramas de agentes con trabajo que no llegó al cambio.
    'agent-work': 'ask',
    // Actúa mientras la definición del proyecto está pendiente, y al crear un
    // proyecto nuevo en una carpeta que todavía no tiene arnés.
    definition: 'ask',
    // Mientras se conversa y se planifica no se programa: el código se escribe
    // solo después de que la persona escribe la palabra «implementa».
    implement: 'deny',
  },
  secretFiles: [],
  notSecretFiles: [],
  protectedFiles: [],
  unprotectedFiles: [],
  protectedBranches: [],
  checks: [],
  dataLossCommands: [],
  publishCommands: [],
  spendCommands: [],
  buildCommands: [],
  // Lo que puede haber en la raíz del proyecto, según la estructura aprobada.
  rootEntries: [],
  // Guías instaladas que este proyecto decidió no seguir.
  ignoredGuides: [],
};

const MESSAGES = {
  'data-loss': {
    title: 'Perder datos o trabajo',
    advice: 'Si no estás seguro, responde que no y pídele al asistente que haga antes un punto de guardado.',
  },
  publish: {
    title: 'Publicar o tocar producción',
    advice: 'Confirma solo si quieres que esto salga de tu equipo ahora.',
  },
  secrets: {
    title: 'Exponer contraseñas o claves',
    advice:
      'El asistente no lee secretos. Para ejecutar un comando que los necesite, usa el programa de secretos (skill starter:secrets). Para cambiar un valor, pide a la persona que edite el archivo.',
  },
  spend: {
    title: 'Gastar dinero',
    advice: 'Confirma solo si aceptas el costo.',
  },
  'guard-config': {
    title: 'Cambiar las protecciones',
    advice:
      'Ese archivo dice qué acciones piden confirmación, cuáles se bloquean y cuáles pasan sin preguntar. Confirma solo si pediste este cambio o el asistente te explicó para qué es.',
  },
  'harness-files': {
    title: 'Cambiar las reglas del arnés',
    advice:
      'Estos archivos guían al asistente en este proyecto, así que no cambian en silencio. Confirma solo si pediste este cambio o el asistente te explicó para qué es.',
  },
  'main-branch': {
    title: 'Guardar directo en la rama principal',
    advice:
      'En este proyecto cada cambio va en su propia rama. Crea una rama para este trabajo, o confirma si de verdad quieres guardar aquí.',
  },
  'agent-work': {
    title: 'Cerrar un cambio con trabajo de agentes sin reunir',
    advice:
      'Hay agentes que guardaron trabajo en sus propias ramas y todavía no está en este cambio. Reúnelo primero, o confirma si ese trabajo es de otro cambio.',
  },
  browser: {
    title: 'Actuar en un sitio web',
    advice:
      'Lo que se hace en un sitio puede no tener vuelta atrás. Confirma solo si quieres que esta acción se haga en la página.',
  },
  definition: {
    title: 'Construir sin una definición aprobada',
    advice:
      'Primero se define qué se va a construir y la persona lo aprueba; así no se programa sobre supuestos. Confirma solo si quieres construir igual. Para que esta pregunta no vuelva, aprueba la definición, aunque sea en modo rápido.',
  },
  implement: {
    title: 'Escribir código sin que la persona diga «implementa»',
    advice:
      'Mientras se conversa y se planifica no se programa. No busques otra forma de escribir el cambio. Termina de entender el pedido, muestra el plan en la conversación y dile a la persona, en una frase, que cuando quiera que lo construyas escriba la palabra «implementa». «Sí», «dale», «hazlo» o responder una pregunta no cuentan. Los documentos (definición, decisiones, incidencias, planes) sí se pueden escribir.',
  },
  'definition-approval': {
    title: 'Aprobar la definición del proyecto',
    advice:
      'Confirma solo si leíste lo que quedó escrito sobre qué se va a construir y estás de acuerdo. Desde aquí el asistente puede escribir código sin volver a preguntar por esto.',
  },
  checks: {
    title: 'Guardar sin comprobar',
    advice:
      'Corre las comprobaciones del proyecto antes de guardar, o confirma si quieres guardar igual.',
  },
};

// Une los valores por defecto con las configuraciones que se entreguen, en orden:
// primero la del nivel Proyecto y después la del nivel Local. En los niveles de
// cada regla gana la última; las listas se suman.
// Lo que no se entiende se ignora y se devuelve como aviso.
export function mergeConfig(...sources) {
  const config = structuredClone(DEFAULT_CONFIG);
  const warnings = [];
  for (const user of sources) {
    if (user === undefined || user === null) continue;
    if (typeof user !== 'object' || Array.isArray(user)) {
      warnings.push('La configuración del guard no es un objeto; se ignora.');
      continue;
    }
    for (const [rule, level] of Object.entries(user.rules ?? {})) {
      if (!(rule in config.rules)) warnings.push(`Regla desconocida: ${rule}`);
      else if (!LEVELS.includes(level)) warnings.push(`Nivel no válido para ${rule}: ${level}`);
      else config.rules[rule] = level;
    }
    if (user.checks !== undefined) {
      const valid =
        Array.isArray(user.checks) &&
        user.checks.every((c) => c && typeof c.name === 'string' && typeof c.command === 'string');
      if (valid) config.checks.push(...user.checks.map((c) => ({ name: c.name, command: c.command })));
      else warnings.push('checks debe ser una lista de comprobaciones con "name" y "command".');
    }
    for (const key of LIST_KEYS) {
      if (user[key] === undefined) continue;
      if (!Array.isArray(user[key]) || user[key].some((v) => typeof v !== 'string')) {
        warnings.push(`${key} debe ser una lista de textos.`);
        continue;
      }
      for (const value of user[key]) {
        if (key.endsWith('Commands')) {
          try {
            new RegExp(value, 'i');
          } catch {
            warnings.push(`Patrón no válido en ${key}: ${value}`);
            continue;
          }
        }
        config[key].push(value);
      }
    }
  }
  return { config, warnings };
}

const LIST_KEYS = [
  'secretFiles',
  'notSecretFiles',
  'protectedFiles',
  'unprotectedFiles',
  'protectedBranches',
  'dataLossCommands',
  'publishCommands',
  'spendCommands',
  'buildCommands',
  'rootEntries',
  'ignoredGuides',
];

// ---------- Archivos de secretos ----------

function baseName(p) {
  return p.split(/[\\/]/).filter(Boolean).pop() ?? '';
}

function globToRegExp(glob) {
  const escaped = glob
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*/g, '\u0000')
    .replace(/\*/g, '[^/]*')
    .replace(/\u0000/g, '.*')
    .replace(/\?/g, '[^/]');
  return new RegExp(`^${escaped}$`, 'i');
}

function matchesGlob(p, glob) {
  const normalized = p.replace(/\\/g, '/').replace(/^\.\//, '');
  const re = globToRegExp(glob.replace(/^\.\//, ''));
  return re.test(normalized) || re.test(baseName(normalized));
}

export function isSecretPath(p, config = DEFAULT_CONFIG) {
  if (typeof p !== 'string' || p === '') return false;
  if (config.notSecretFiles.some((g) => matchesGlob(p, g))) return false;
  if (config.secretFiles.some((g) => matchesGlob(p, g))) return true;
  const name = baseName(p).toLowerCase();
  if (/^\.env(\..+)?$/.test(name)) {
    return !/\.(example|sample|template|dist|defaults?)$/.test(name);
  }
  if (/\.(pem|key|p12|pfx)$/.test(name)) return true;
  if (/^id_(rsa|dsa|ecdsa|ed25519)$/.test(name)) return true;
  return false;
}

// ---------- Archivos del arnés ----------

// Instrucciones, reglas y permisos del proyecto: no deben cambiar en silencio.
export function isHarnessPath(p, config = DEFAULT_CONFIG) {
  if (typeof p !== 'string' || p === '') return false;
  const normalized = p.replace(/\\/g, '/');
  if (config.unprotectedFiles.some((g) => matchesGlob(normalized, g))) return false;
  const name = baseName(normalized);
  if (name === 'CLAUDE.md' || name === 'AGENTS.md') return true;
  if (/(^|\/)\.claude\/settings\.json$/.test(normalized)) return true;
  if (/(^|\/)\.claude\/rules\//.test(normalized)) return true;
  if (/(^|\/)docs\/rules\.md$/.test(normalized)) return true;
  return config.protectedFiles.some((g) => matchesGlob(normalized, g));
}

function isGuardConfigPath(p) {
  if (typeof p !== 'string') return false;
  const normalized = p.replace(/\\/g, '/');
  return normalized.endsWith(CONFIG_FILE) || normalized.endsWith(LOCAL_CONFIG_FILE);
}

// ---------- Lectura de comandos ----------

// Separa un comando compuesto en partes simples, respetando las comillas.
export function splitSegments(command) {
  const segments = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (quote) {
      current += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '\n' || ch === ';' || ch === '|' || ch === '&') {
      segments.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  segments.push(current);
  // Comandos dentro de $(...) o de comillas invertidas también se ejecutan.
  for (const m of command.matchAll(/\$\(([^()]*)\)/g)) segments.push(m[1]);
  for (const m of command.matchAll(/`([^`]*)`/g)) segments.push(m[1]);
  return segments.map((s) => s.trim()).filter(Boolean);
}

// Separa una parte en palabras. Recuerda cuáles venían entre comillas.
export function tokenize(segment) {
  const tokens = [];
  let text = '';
  let quoted = false;
  let started = false;
  let quote = null;
  const push = () => {
    if (started) tokens.push({ text, quoted });
    text = '';
    quoted = false;
    started = false;
  };
  for (const ch of segment) {
    if (quote) {
      if (ch === quote) quote = null;
      else text += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      quoted = true;
      started = true;
      continue;
    }
    if (/\s/.test(ch)) {
      push();
      continue;
    }
    text += ch;
    started = true;
  }
  push();
  return tokens;
}

const WRAPPERS = new Set(['sudo', 'command', 'env', 'time', 'nohup', 'exec']);

// Quita lo que va antes del comando real: variables (A=1), sudo, etc.
function stripPrefix(tokens) {
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i].text;
    if (!tokens[i].quoted && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t) || WRAPPERS.has(t))) i++;
    else break;
  }
  return tokens.slice(i);
}

// Programas que muestran el contenido de un archivo.
const READERS = new Set([
  'cat', 'less', 'more', 'head', 'tail', 'bat', 'sed', 'awk', 'grep', 'egrep', 'fgrep', 'rg', 'ag',
  'cut', 'sort', 'uniq', 'strings', 'xxd', 'od', 'hexdump', 'nl', 'tac', 'base64', 'diff', 'cmp',
  'open', 'code', 'vim', 'vi', 'nano', 'emacs', 'type', 'get-content', 'gc', 'select-string', 'sls',
  'source', '.', 'jq', 'yq', 'tee', 'wc', 'paste', 'column', 'rev', 'fold', 'pbcopy', 'clip',
]);

// Programas que solo miran: no publican aunque el texto diga "deploy".
const PATTERN_FIRST = new Set(['grep', 'egrep', 'fgrep', 'rg', 'ag', 'ack', 'findstr', 'select-string', 'sed', 'awk']);
const LOOKERS = new Set([...READERS, 'ls', 'dir', 'find', 'echo', 'printf', 'cd', 'mkdir', 'touch', 'stat', 'test', 'which', 'man']);

const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace']);

// Devuelve el subcomando de git y sus argumentos, saltando opciones como -C.
function parseGit(args) {
  let i = 0;
  while (i < args.length && args[i].startsWith('-')) {
    i += GIT_OPTIONS_WITH_VALUE.has(args[i]) ? 2 : 1;
  }
  return { sub: args[i], rest: args.slice(i + 1) };
}

function hasFlag(args, ...flags) {
  return args.some((a) => {
    if (flags.includes(a)) return true;
    // Banderas cortas agrupadas: -rf, -am
    if (/^-[A-Za-z]+$/.test(a)) {
      return flags.some((f) => /^-[A-Za-z]$/.test(f) && a.includes(f[1]));
    }
    return false;
  });
}

function pathPieces(token) {
  // "--env-file=.env" y "<.env" contienen rutas dentro de la palabra.
  return token.split('=').map((p) => p.replace(/^[<>]+/, '')).filter(Boolean);
}

// message: qué texto de MESSAGES usar, si no es el de la regla.
function finding(rule, what, message) {
  return message ? { rule, what, message } : { rule, what };
}

// Para qué sirve cada archivo del arnés, dicho en simple.
function harnessRole(p) {
  const normalized = String(p).replace(/\\/g, '/');
  const name = baseName(normalized);
  if (name === 'CLAUDE.md' || name === 'AGENTS.md') return 'las instrucciones que el asistente lee al empezar';
  if (/\.claude\/settings\.json$/.test(normalized)) return 'los permisos: lo que el asistente puede hacer sin preguntar';
  if (/\.claude\/rules\//.test(normalized)) return 'una regla del proyecto';
  if (/docs\/rules\.md$/.test(normalized)) return 'el registro de las reglas del proyecto';
  return 'un archivo que el proyecto marcó como protegido';
}

const describeHarness = (paths) => paths.map((p) => `${p}: ${harnessRole(p)}`).join('; ');

function isDangerousTarget(target) {
  const t = target.replace(/["']/g, '');
  return (
    /^\/+\*?$/.test(t) ||
    /^~\/?\*?$/.test(t) ||
    /^\$\{?HOME\}?\/?\*?$/.test(t) ||
    /^[A-Za-z]:[\\/]?\*?$/.test(t)
  );
}

// where: la carpeta a la que el comando se movió antes con cd, si se sabe.
// Pedir la ayuda de una herramienta (--help) solo muestra texto: no publica ni
// crea nada, aunque el comando nombre "deploy" o cree recursos.
function checkSegment(segment, config, where = '') {
  const found = inspectSegment(segment, config, where);
  const onlyHelp = stripPrefix(tokenize(segment)).some((t) => !t.quoted && t.text === '--help');
  return onlyHelp ? found.filter((f) => f.rule !== 'publish' && f.rule !== 'spend') : found;
}

function inspectSegment(segment, config, where = '') {
  const found = [];
  const tokens = stripPrefix(tokenize(segment));
  if (tokens.length === 0) return found;
  const words = tokens.map((t) => t.text);
  const cmd = baseName(words[0]).toLowerCase().replace(/\.exe$/, '');
  const args = words.slice(1);
  const lowerArgs = args.map((a) => a.toLowerCase());

  // --- Patrones propios del proyecto ---
  const custom = [
    ['dataLossCommands', 'data-loss'],
    ['publishCommands', 'publish'],
    ['spendCommands', 'spend'],
  ];
  for (const [key, rule] of custom) {
    for (const pattern of config[key]) {
      if (new RegExp(pattern, 'i').test(segment)) {
        found.push(finding(rule, `El comando coincide con una regla del proyecto (${pattern}).`));
      }
    }
  }

  // --- Perder datos o trabajo ---
  if (cmd === 'rm') {
    const targets = args.filter((a) => !a.startsWith('-'));
    if (targets.some(isDangerousTarget)) {
      found.push({ ...finding('data-loss', 'Este comando borraría todo el equipo o toda la carpeta personal.'), force: 'deny' });
    } else if (hasFlag(args, '-r', '-R', '--recursive')) {
      found.push({
        ...finding('data-loss', `Este comando borra por completo ${targets.join(', ') || 'un destino que no se pudo leer'}${where ? ` (dentro de ${where})` : ''}, con todo lo que tenga dentro, y no pasa por la papelera: no se puede recuperar.`),
        // Las rutas completas de lo que se borra, para saber si hay algo que perder.
        removes: targets.map((t) => (where && !/^([/~$]|[A-Za-z]:)/.test(t) ? `${where}/${t}` : t)),
      });
    }
  }
  if (cmd === 'remove-item' || cmd === 'ri') {
    if (lowerArgs.includes('-recurse') || lowerArgs.includes('-r')) {
      found.push(finding('data-loss', 'Este comando borra carpetas completas y no pasan por la papelera.'));
    }
  }
  if ((cmd === 'rd' || cmd === 'rmdir' || cmd === 'del' || cmd === 'erase') && lowerArgs.includes('/s')) {
    found.push(finding('data-loss', 'Este comando borra carpetas completas y no pasan por la papelera.'));
  }
  if (cmd === 'find' && args.includes('-delete')) {
    found.push(finding('data-loss', 'Este comando borra todos los archivos que encuentra.'));
  }
  if (/\b(drop\s+(table|database|schema)|truncate\s+table)\b/i.test(segment)) {
    found.push(finding('data-loss', 'Este comando borra datos de una base de datos.'));
  }

  // --- git ---
  if (cmd === 'git') {
    const { sub, rest } = parseGit(args);
    if (sub === 'push') {
      if (hasFlag(rest, '-f', '--force', '--force-with-lease') || rest.some((a) => a.startsWith('--force'))) {
        found.push(finding('data-loss', 'Subir con fuerza reemplaza el historial remoto y puede borrar trabajo de otras personas.'));
      }
      if (!hasFlag(rest, '-n', '--dry-run')) found.push(finding('publish', 'Este comando sube tus cambios al repositorio remoto.'));
    }
    if (sub === 'reset' && rest.includes('--hard')) {
      found.push(finding('data-loss', 'Este comando descarta todos los cambios que no se han guardado.'));
    }
    if (sub === 'clean' && (hasFlag(rest, '-f', '--force') || rest.some((a) => /^-[a-zA-Z]*f/.test(a)))) {
      found.push(finding('data-loss', 'Este comando borra los archivos nuevos que aún no se han guardado.'));
    }
    if (sub === 'checkout' && (rest.includes('--') || rest.includes('.'))) {
      found.push(finding('data-loss', 'Este comando descarta cambios que no se han guardado.'));
    }
    if (sub === 'restore' && !rest.includes('--staged')) {
      found.push(finding('data-loss', 'Este comando descarta cambios que no se han guardado.'));
    }
    if (sub === 'branch' && hasFlag(rest, '-D')) {
      found.push(finding('data-loss', 'Este comando borra una rama aunque tenga trabajo sin integrar.'));
    }
    if (sub === 'stash' && (rest[0] === 'drop' || rest[0] === 'clear')) {
      found.push(finding('data-loss', 'Este comando borra trabajo guardado temporalmente.'));
    }
    // Secretos y git
    const SAFE_GIT = new Set(['check-ignore', 'status', 'ls-files', 'rm']);
    const secretArgs = rest.flatMap(pathPieces).filter((p) => isSecretPath(p, config));
    if (secretArgs.length > 0 && !SAFE_GIT.has(sub)) {
      const what =
        sub === 'add'
          ? `Esto dejaría un archivo de secretos (${secretArgs.join(', ')}) en el control de versiones.`
          : `Este comando mostraría el contenido de un archivo de secretos (${secretArgs.join(', ')}).`;
      found.push(finding('secrets', what));
    }
    return found;
  }

  // --- Publicar ---
  if (cmd === 'gh' && ((args[0] === 'release' && args[1] === 'create') || (args[0] === 'pr' && args[1] === 'merge'))) {
    found.push(finding('publish', 'Este comando publica o integra cambios en el repositorio remoto.'));
  }
  if (!LOOKERS.has(cmd)) {
    const publishWord = tokens.slice(1).find((t) => !t.quoted && /^(deploy|publish|release)(:.+)?$/i.test(t.text));
    // Con --dry-run la herramienta solo ensaya: arma todo y no publica nada.
    const rehearsal = tokens.some((t) => !t.quoted && t.text === '--dry-run');
    if (publishWord && !rehearsal) {
      found.push(finding('publish', `Este comando parece publicar algo ("${publishWord.text}").`));
    }
  }

  // --- Secretos ---
  // En un buscador, el primer argumento que no es opción es el texto buscado, no
  // un archivo: "grep 'import.meta.env' src" no lee ningún archivo de secretos.
  const patternAt = PATTERN_FIRST.has(cmd) ? args.findIndex((a) => !a.startsWith('-')) : -1;
  const fileArgs = args.filter((_, index) => index !== patternAt);
  const secretPaths = fileArgs.flatMap(pathPieces).filter((p) => isSecretPath(p, config));
  if (secretPaths.length > 0) {
    const names = secretPaths.join(', ');
    if (READERS.has(cmd)) {
      found.push(finding('secrets', `Este comando mostraría el contenido de un archivo de secretos (${names}).`));
    } else if (cmd === 'cp' || cmd === 'mv' || cmd === 'copy' || cmd === 'move' || cmd === 'copy-item' || cmd === 'move-item' || cmd === 'scp' || cmd === 'rsync') {
      const plain = args.filter((a) => !a.startsWith('-'));
      const sources = plain.slice(0, -1);
      if (sources.some((s) => isSecretPath(s, config))) {
        found.push(finding('secrets', `Este comando copiaría un archivo de secretos (${names}) a otro lugar.`));
      }
    } else if (args.some((a) => /^<+/.test(a) && isSecretPath(a.replace(/^<+/, ''), config))) {
      found.push(finding('secrets', `Este comando leería un archivo de secretos (${names}).`));
    }
  }
  const redirectIn = segment.match(/<\s*([^\s<>]+)/);
  if (redirectIn && isSecretPath(redirectIn[1], config) && !found.some((f) => f.rule === 'secrets')) {
    found.push(finding('secrets', `Este comando leería un archivo de secretos (${redirectIn[1]}).`));
  }

  // --- Configuración del guard y archivos del arnés ---
  // Lo que va entre comillas es texto o un programa, no una redirección: un
  // "x => x" dentro de node -e no escribe en un archivo. Se conserva la ruta
  // entre comillas que va justo después de un > ("> 'mi archivo'").
  const unquoted = segment.replace(/(?<!>\s*)('[^']*'|"[^"]*")/g, "''");
  const writesTo = [...unquoted.matchAll(/(?<![=\-])>>?\s*([^\s<>|&;]+)/g)].map((m) => m[1].replace(/["']/g, '')).filter(Boolean);
  // Programas que normalmente solo leen, pero que así usados escriben.
  const editsInPlace =
    cmd === 'tee' || (cmd === 'sed' && args.some((arg) => /^(-i|--in-place)/.test(arg)));
  const writes = editsInPlace || (!READERS.has(cmd) && !LOOKERS.has(cmd));
  const touched = writes ? args.flatMap(pathPieces) : [];
  const changed = [...touched, ...writesTo];
  // Lo que este comando escribe o mueve de forma directa: cuenta como programar
  // si cae en el código del proyecto (lo decide evaluate, que sabe dónde está).
  const direct = [...writesTo, ...(editsInPlace || cmd === 'cp' || cmd === 'mv' ? args.flatMap(pathPieces) : [])];
  if (direct.length > 0) found.push({ rule: 'implement', what: '', buildPaths: direct, where });
  if (/^(npm|pnpm|yarn|bun)$/.test(cmd) && /^(add|remove|uninstall|rm)$/.test(lowerArgs.find((a) => !a.startsWith('-')) ?? '')) {
    found.push({ rule: 'implement', what: 'Este comando agrega o quita librerías del proyecto', direct: true });
  }
  // El registro de la definición escrito desde un comando: no se puede leer
  // con certeza qué deja escrito, así que se trata como una aprobación.
  const definitionFiles = changed.filter((p) => p.replace(/\\/g, '/').endsWith(DEFINITION_FILE));
  if (definitionFiles.length > 0) {
    found.push({ rule: 'definition', what: 'Este comando escribe el registro que dice si aprobaste lo que se va a construir.', message: 'definition-approval', definitionFile: definitionFiles[0], approves: /approved/.test(segment) });
  }
  const guardFiles = changed.filter(isGuardConfigPath);
  if (guardFiles.length > 0) {
    found.push({ ...finding('guard-config', `Este comando cambia la configuración de las protecciones (${guardFiles.join(', ')}).`), paths: guardFiles });
  }
  const harness = changed.filter((p) => !isGuardConfigPath(p) && isHarnessPath(p, config));
  if (harness.length > 0) {
    found.push({ ...finding('harness-files', `Este comando cambia archivos del arnés (${describeHarness(harness)}).`), paths: harness });
  }

  return found;
}

// ¿El comando agrega "todo" al control de versiones?
export function addsEverything(command) {
  return splitSegments(command).some((segment) => {
    const words = stripPrefix(tokenize(segment)).map((t) => t.text);
    if (baseName(words[0] ?? '') !== 'git') return false;
    const { sub, rest } = parseGit(words.slice(1));
    if (sub === 'add') return rest.some((a) => a === '.' || a === '-A' || a === '--all' || a === '-u' || a === '*');
    if (sub === 'commit') return hasFlag(rest, '-a', '--all');
    return false;
  });
}

// ¿El comando hace un punto de guardado?
export function isCommit(command) {
  return splitSegments(command).some((segment) => {
    const words = stripPrefix(tokenize(segment)).map((t) => t.text);
    if (baseName(words[0] ?? '') !== 'git') return false;
    return parseGit(words.slice(1)).sub === 'commit';
  });
}

// Un comando que cierra un cambio: unir una rama a otra, o abrir o unir un pedido
// de revisión. Devuelve la rama que se está cerrando ('HEAD' si es la actual), o
// null si el comando no cierra nada.
export function closingRef(command) {
  for (const segment of splitSegments(command)) {
    const words = stripPrefix(tokenize(segment)).map((t) => t.text);
    const program = baseName(words[0] ?? '');
    if (program === 'git') {
      const { sub, rest } = parseGit(words.slice(1));
      if (sub !== 'merge') continue;
      if (rest.some((w) => ['--abort', '--continue', '--quit'].includes(w))) continue;
      const ref = rest.find((w) => !w.startsWith('-'));
      // Unir la rama de un agente es justamente reunir su trabajo.
      if (ref && !ref.startsWith('worktree-')) return ref;
    }
    if (program === 'gh' && words[1] === 'pr' && ['create', 'merge'].includes(words[2])) return 'HEAD';
  }
  return null;
}

// ---------- Definición del proyecto ----------

// Lo que no es construir: los documentos, la configuración del arnés y los
// archivos de texto que acompañan a cualquier proyecto. La ruta es relativa a
// la raíz del proyecto.
const NOT_BUILDING = /^(\.gitignore|\.gitattributes|\.editorconfig|LICEN[CS]E(\..*)?)$/i;

export function isBuildPath(relative) {
  if (typeof relative !== 'string' || relative === '') return false;
  const p = relative.replace(/\\/g, '/').replace(/^\.\//, '');
  if (p.startsWith('../')) return false;
  if (/^(docs|\.claude)\//.test(p)) return false;
  if (/\.(md|mdx|txt)$/i.test(p)) return false;
  return !NOT_BUILDING.test(baseName(p));
}

// La ruta dentro del proyecto de algo que un comando escribe, o null si cae
// fuera (una carpeta temporal, por ejemplo).
function insideProject(target, where, root) {
  const clean = (p) => String(p).replace(/\\/g, '/').replace(/\/+$/, '');
  const absolute = (p) => /^([/~$]|[A-Za-z]:)/.test(p);
  const base = clean(root ?? '');
  let full = clean(target);
  if (!absolute(full) && where) full = `${clean(where)}/${full}`;
  if (!absolute(full)) return full.replace(/^\.\//, '');
  if (base && full.startsWith(`${base}/`)) return full.slice(base.length + 1);
  return null;
}

// Comandos que crean el esqueleto de un proyecto: el momento en que nace el
// código. Activar el control de versiones no cuenta: no construye nada.
const CREATES_PROJECT = [
  /^(npm|pnpm|yarn|bun)\s+(create|init)\b/i,
  /^(npx|bunx)\s+(--?\S+\s+)*create-/i,
  /^(pnpm|yarn)\s+dlx\s+(--?\S+\s+)*create-/i,
];

export function createsProject(command, config = DEFAULT_CONFIG) {
  for (const segment of splitSegments(command)) {
    const words = stripPrefix(tokenize(segment)).map((t) => t.text);
    if (words.length === 0) continue;
    const text = words.join(' ');
    if (CREATES_PROJECT.some((re) => re.test(text))) return 'crea el esqueleto de un proyecto';
    if (config.buildCommands.some((re) => new RegExp(re, 'i').test(text))) return 'empieza a construir';
  }
  return null;
}

// Lo que se escribiría en el registro de la definición, si lo deja aprobado.
function approvesDefinition(toolInput) {
  const text = String(toolInput.content ?? toolInput.new_string ?? '');
  if (!/"status"\s*:\s*"approved"/.test(text)) return null;
  const depth = text.match(/"depth"\s*:\s*"([^"]+)"/);
  return depth ? depth[1] : 'sin indicar';
}

// ---------- Decisión ----------

function strictest(findings, config) {
  let best = null;
  for (const f of findings) {
    const level = f.force ?? config.rules[f.rule] ?? 'ask';
    if (level === 'allow') continue;
    if (!best || LEVELS.indexOf(level) > LEVELS.indexOf(best.level)) best = { ...f, level };
  }
  return best;
}

function toDecision(best) {
  if (!best) return { decision: 'allow' };
  const message = MESSAGES[best.message ?? best.rule];
  return {
    decision: best.level,
    rule: best.rule,
    reason: `Protección: ${message.title}. ${best.what} ${message.advice}${best.level === 'ask' ? ' Si no sabes por qué aparece esta pregunta, responde que no y pídele al asistente que te lo explique.' : ''}`,
  };
}

// input: lo que Claude Code envía antes de usar una herramienta.
// context.pendingFiles: archivos nuevos o modificados que git aún no ha guardado.
// context.exists(ruta): dice si un archivo ya existe.
// context.checksState: { status: 'passed' | 'failed' | 'stale' | 'missing', failed: [] }
// context.disposable(ruta): true si borrar eso no pierde nada que importe.
// context.newborn(ruta): true si ese archivo todavía no está en ningún punto de
//   guardado del proyecto.
// context.definitionHere: estado de la definición en la carpeta de trabajo:
//   'pending' | 'approved' | 'none' (hay arnés, sin registro) | 'no-harness'
// context.definitionFor(ruta): { status, relative } para el proyecto de ese archivo.
// ---------- Navegador ----------

// Qué cuenta como actuar en un sitio vive en browser-actions.mjs, que también usa
// el mod que pregunta.
export { browserWrite };

// Quita el texto que va dentro de un bloque (<<EOF ... EOF) cuando ese bloque
// es contenido para un programa o un archivo, no comandos. Un bloque que se
// entrega a un intérprete de comandos (sh, bash...) se deja: eso sí se ejecuta.
export function withoutBlocks(command) {
  const out = [];
  let closing = null;
  for (const line of String(command).split('\n')) {
    if (closing !== null) {
      if (line.trim() === closing) closing = null;
      continue;
    }
    out.push(line);
    const open = line.match(/<<-?\s*(['"]?)([A-Za-z_][\w]*)\1/);
    if (open && !/(^|[\s|;&(])(sh|bash|zsh|ksh|dash|fish|pwsh|powershell)(\s|$)/.test(line)) closing = open[2];
  }
  return out.join('\n');
}

export function evaluate(input, config = DEFAULT_CONFIG, context = {}) {
  const tool = input?.tool_name;
  const toolInput = input?.tool_input ?? {};
  const findings = [];

  if (tool === 'Bash' || tool === 'PowerShell') {
    const command = String(toolInput.command ?? '');
    // Se sigue a qué carpeta se mueve el comando, para decir dónde actúa.
    let where = '';
    for (const segment of splitSegments(command)) {
      const words = stripPrefix(tokenize(segment)).map((t) => t.text);
      if (words[0] === 'cd' && words[1]) {
        const target = words[1].replace(/\/+$/, '');
        where = /^([/~]|[A-Za-z]:)/.test(target) || where === '' ? target : `${where}/${target}`;
        continue;
      }
      findings.push(...checkSegment(segment, config, where));
    }
    // Publicar y gastar cuentan solo si el comando lo hace de verdad, no si la
    // palabra aparece en un texto que el comando escribe (un plan, una nota).
    const plain = withoutBlocks(command);
    if (plain !== command) {
      const executed = splitSegments(plain).flatMap((segment) => checkSegment(segment, config, ''));
      const stays = (f) => (f.rule !== 'publish' && f.rule !== 'spend') || executed.some((e) => e.rule === f.rule);
      findings.splice(0, findings.length, ...findings.filter(stays));
    }
    if (config.checks.length > 0 && isCommit(command)) {
      const state = context.checksState ?? { status: 'missing' };
      if (state.status === 'failed') {
        findings.push(finding('checks', `Hay comprobaciones que fallan (${(state.failed ?? []).join(', ')}).`));
      } else if (state.status === 'stale') {
        findings.push(finding('checks', 'Hubo cambios después de la última vez que se corrieron las comprobaciones.'));
      } else if (state.status === 'missing') {
        findings.push(finding('checks', 'Las comprobaciones del proyecto todavía no se han corrido.'));
      }
    }
    if (config.protectedBranches.length > 0 && isCommit(command) && context.currentBranch) {
      if (config.protectedBranches.includes(context.currentBranch)) {
        findings.push(finding('main-branch', `Este punto de guardado quedaría directo en la rama "${context.currentBranch}".`));
      }
    }
    if (context.pendingAgentBranches?.length > 0) {
      findings.push(
        finding('agent-work', `Queda trabajo de agentes sin reunir en: ${context.pendingAgentBranches.join(', ')}.`),
      );
    }
    const creates = createsProject(command, config);
    if (context.implement === 'missing') {
      if (creates) findings.push({ rule: 'implement', what: `Este comando ${creates}`, direct: true });
      // Un programa metido en el comando que abre archivos para escribirlos.
      if (/<<-?\s*['"]?\w+/.test(command) && (/open\([^)]*,\s*['"][wa]/.test(command) || /writeFile/.test(command))) {
        findings.push({ rule: 'implement', what: 'Este comando cambia archivos con un programa escrito dentro del comando. Los archivos se crean y se cambian con las herramientas de escribir y de editar', direct: true });
      }
    }
    if (creates && context.definitionHere === 'pending') {
      findings.push(finding('definition', `Este comando ${creates} y la definición del proyecto todavía no está aprobada.`));
    } else if (creates && context.definitionHere === 'no-harness') {
      findings.push(finding('definition', `Este comando ${creates} y todavía no se ha definido qué se va a construir.`));
    }
    if (addsEverything(command)) {
      const secrets = (context.pendingFiles ?? []).filter((p) => isSecretPath(p, config));
      if (secrets.length > 0) {
        findings.push(
          finding('secrets', `Esto dejaría archivos de secretos (${secrets.join(', ')}) en el control de versiones. Agrégalos primero a la lista de archivos ignorados.`),
        );
      }
    }
  } else if (browserWrite(tool, toolInput)) {
    findings.push(finding('browser', `Esto cambia algo en una página web (${browserWrite(tool, toolInput)}).`));
  } else if (['Read', 'Edit', 'Write', 'NotebookEdit'].includes(tool)) {
    const filePath = String(toolInput.file_path ?? toolInput.notebook_path ?? '');
    if (isSecretPath(filePath, config)) {
      const what =
        tool === 'Read'
          ? `Esta acción leería un archivo de secretos (${baseName(filePath)}).`
          : `El asistente no escribe archivos de secretos (${baseName(filePath)}). Puede crear un archivo de ejemplo sin valores reales para que la persona lo complete.`;
      findings.push(finding('secrets', what));
    }
    if (tool !== 'Read' && filePath.replace(/\\/g, '/').endsWith(DEFINITION_FILE)) {
      const depth = approvesDefinition(toolInput);
      if (depth) {
        findings.push(
          finding('definition', `Esto deja registrado que aprobaste lo que se va a construir (profundidad: ${depth}).`, 'definition-approval'),
        );
      }
    } else if (tool !== 'Read') {
      const state = context.definitionFor?.(filePath);
      if (context.implement === 'missing' && state && state.status !== 'no-harness' && isBuildPath(state.relative)) {
        findings.push({ rule: 'implement', what: `Esto escribe código (${state.relative})`, direct: true });
      }
      if (state?.status === 'pending' && isBuildPath(state.relative)) {
        findings.push(
          finding('definition', `Esto escribe código (${state.relative}) y la definición del proyecto todavía no está aprobada.`),
        );
      }
    }
    if (tool !== 'Read' && isGuardConfigPath(filePath)) {
      findings.push({ ...finding('guard-config', `Este cambio modifica la configuración de las protecciones (${baseName(filePath)}).`), paths: [filePath] });
    } else if (tool !== 'Read' && isHarnessPath(filePath, config) && (context.exists?.(filePath) ?? true)) {
      // Crear un archivo nuevo no pide confirmación; cambiar uno que ya existe, sí.
      findings.push({ ...finding('harness-files', `Este cambio modifica un archivo del arnés (${describeHarness([baseName(filePath) === filePath ? filePath : filePath.replace(/\\/g, '/').split('/').slice(-2).join('/')])}).`), paths: [filePath] });
    }
  } else if (tool === 'Grep') {
    const candidates = [toolInput.path, toolInput.glob].filter((v) => typeof v === 'string');
    if (candidates.some((p) => isSecretPath(p, config))) {
      findings.push(finding('secrets', 'Esta búsqueda mostraría el contenido de un archivo de secretos.'));
    }
  }

  // Mientras el arnés nace no se pregunta por sus propios archivos: hasta su
  // primer punto de guardado no hay reglas anteriores que proteger. El nivel
  // Local nunca se guarda, así que siempre pregunta.
  // Crear el registro de la definición por primera vez, en pendiente, no es
  // aprobar nada.
  // Borrar lo que no tiene nada que perder no pregunta: lo que no existe, lo que
  // el control de versiones ignora (se vuelve a generar), lo que está guardado
  // sin cambios pendientes (se recupera) y lo recién generado que nunca se guardó. Lo decide guard.mjs mirando el disco.
  // «implementa»: solo cuenta mientras falta la palabra, y solo lo que cae en
  // el código del proyecto.
  for (let i = findings.length - 1; i >= 0; i -= 1) {
    const f = findings[i];
    if (f.rule !== 'implement') continue;
    if (context.implement !== 'missing') {
      findings.splice(i, 1);
    } else if (!f.direct) {
      const hit = (f.buildPaths ?? []).map((p) => insideProject(p, f.where, context.root)).find((p) => p && isBuildPath(p));
      if (hit) findings[i] = { rule: 'implement', what: `Este comando escribe código (${hit})` };
      else findings.splice(i, 1);
    }
  }
  for (const f of findings) if (f.rule === 'implement' && !/[.]$/.test(f.what)) f.what = `${f.what} y la persona todavía no ha escrito «implementa».`;
  const worthAsking = findings.filter(
    (f) => !f.removes || f.removes.length === 0 || !f.removes.every((p) => !/[*?[\]{}]/.test(p) && context.disposable?.(p) === true),
  );
  const real = worthAsking.filter((f) => !f.definitionFile || f.approves || (context.exists?.(f.definitionFile) ?? true));
  const born = real.filter(
    (f) =>
      !f.paths ||
      !f.paths.every((p) => !String(p).replace(/\\/g, '/').endsWith(LOCAL_CONFIG_FILE) && context.newborn?.(p) === true),
  );
  return toDecision(strictest(born, config));
}
