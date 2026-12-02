// Reglas del guard. Funciones puras: reciben la acción y devuelven una decisión.
// No leen archivos ni ejecutan nada; eso lo hace guard.mjs.

export const CONFIG_FILE = '.claude/starter-guard.json';

const LEVELS = ['allow', 'ask', 'deny'];

export const DEFAULT_CONFIG = {
  rules: {
    'data-loss': 'ask',
    publish: 'ask',
    secrets: 'deny',
    spend: 'ask',
    'guard-config': 'ask',
  },
  secretFiles: [],
  notSecretFiles: [],
  dataLossCommands: [],
  publishCommands: [],
  spendCommands: [],
};

const MESSAGES = {
  'data-loss': {
    title: 'Perder datos o trabajo',
    advice: 'Si no estás seguro, haz antes un punto de guardado.',
  },
  publish: {
    title: 'Publicar o tocar producción',
    advice: 'Confirma solo si quieres que esto salga de tu equipo ahora.',
  },
  secrets: {
    title: 'Exponer contraseñas o claves',
    advice:
      'El asistente no lee secretos. Usa el script de secretos para ejecutar comandos que los necesiten, o pide a la persona que edite el archivo.',
  },
  spend: {
    title: 'Gastar dinero',
    advice: 'Confirma solo si aceptas el costo.',
  },
  'guard-config': {
    title: 'Cambiar las protecciones',
    advice:
      'Antes de confirmar, la persona debe conocer los riesgos y beneficios de este cambio.',
  },
};

// Une la configuración del proyecto con los valores por defecto.
// Lo que no se entiende se ignora y se devuelve como aviso.
export function mergeConfig(user) {
  const config = structuredClone(DEFAULT_CONFIG);
  const warnings = [];
  if (user === undefined || user === null) return { config, warnings };
  if (typeof user !== 'object' || Array.isArray(user)) {
    warnings.push('La configuración del guard no es un objeto; se usan los valores por defecto.');
    return { config, warnings };
  }
  for (const [rule, level] of Object.entries(user.rules ?? {})) {
    if (!(rule in config.rules)) warnings.push(`Regla desconocida: ${rule}`);
    else if (!LEVELS.includes(level)) warnings.push(`Nivel no válido para ${rule}: ${level}`);
    else config.rules[rule] = level;
  }
  for (const key of ['secretFiles', 'notSecretFiles', 'dataLossCommands', 'publishCommands', 'spendCommands']) {
    if (user[key] === undefined) continue;
    if (!Array.isArray(user[key]) || user[key].some((v) => typeof v !== 'string')) {
      warnings.push(`${key} debe ser una lista de textos.`);
      continue;
    }
    if (key.endsWith('Commands')) {
      for (const pattern of user[key]) {
        try {
          new RegExp(pattern, 'i');
          config[key].push(pattern);
        } catch {
          warnings.push(`Patrón no válido en ${key}: ${pattern}`);
        }
      }
    } else {
      config[key] = [...user[key]];
    }
  }
  return { config, warnings };
}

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

function finding(rule, what) {
  return { rule, what };
}

function isDangerousTarget(target) {
  const t = target.replace(/["']/g, '');
  return (
    /^\/+\*?$/.test(t) ||
    /^~\/?\*?$/.test(t) ||
    /^\$\{?HOME\}?\/?\*?$/.test(t) ||
    /^[A-Za-z]:[\\/]?\*?$/.test(t)
  );
}

function checkSegment(segment, config) {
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
      found.push(finding('data-loss', `Este comando borra carpetas completas (${targets.join(', ') || 'sin destino claro'}) y no pasan por la papelera.`));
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
      found.push(finding('publish', 'Este comando sube tus cambios al repositorio remoto.'));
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
    if (publishWord) {
      found.push(finding('publish', `Este comando parece publicar algo ("${publishWord.text}").`));
    }
  }

  // --- Secretos ---
  const secretPaths = args.flatMap(pathPieces).filter((p) => isSecretPath(p, config));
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

  // --- Configuración del guard ---
  if (!READERS.has(cmd) && !LOOKERS.has(cmd) && words.some((w) => w.replace(/\\/g, '/').includes(CONFIG_FILE))) {
    found.push(finding('guard-config', 'Este comando cambia la configuración de las protecciones.'));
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
  const message = MESSAGES[best.rule];
  return {
    decision: best.level,
    rule: best.rule,
    reason: `Protección: ${message.title}. ${best.what} ${message.advice}`,
  };
}

// input: lo que Claude Code envía antes de usar una herramienta.
// context.pendingFiles: archivos nuevos o modificados que git aún no ha guardado.
export function evaluate(input, config = DEFAULT_CONFIG, context = {}) {
  const tool = input?.tool_name;
  const toolInput = input?.tool_input ?? {};
  const findings = [];

  if (tool === 'Bash' || tool === 'PowerShell') {
    const command = String(toolInput.command ?? '');
    for (const segment of splitSegments(command)) findings.push(...checkSegment(segment, config));
    if (addsEverything(command)) {
      const secrets = (context.pendingFiles ?? []).filter((p) => isSecretPath(p, config));
      if (secrets.length > 0) {
        findings.push(
          finding('secrets', `Esto dejaría archivos de secretos (${secrets.join(', ')}) en el control de versiones. Agrégalos primero a la lista de archivos ignorados.`),
        );
      }
    }
  } else if (['Read', 'Edit', 'Write', 'NotebookEdit'].includes(tool)) {
    const filePath = String(toolInput.file_path ?? toolInput.notebook_path ?? '');
    if (isSecretPath(filePath, config)) {
      const what =
        tool === 'Read'
          ? `Esta acción leería un archivo de secretos (${baseName(filePath)}).`
          : `El asistente no escribe archivos de secretos (${baseName(filePath)}). Puede crear un archivo de ejemplo sin valores reales para que la persona lo complete.`;
      findings.push(finding('secrets', what));
    }
    if (tool !== 'Read' && filePath.replace(/\\/g, '/').endsWith(CONFIG_FILE)) {
      findings.push(finding('guard-config', 'Este cambio modifica la configuración de las protecciones.'));
    }
  } else if (tool === 'Grep') {
    const candidates = [toolInput.path, toolInput.glob].filter((v) => typeof v === 'string');
    if (candidates.some((p) => isSecretPath(p, config))) {
      findings.push(finding('secrets', 'Esta búsqueda mostraría el contenido de un archivo de secretos.'));
    }
  }

  return toDecision(strictest(findings, config));
}
