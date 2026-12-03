// Qué acciones de las herramientas de navegador cambian algo en una página.
// Funciones puras, sin leer archivos: las usan el guard y el mod que pregunta,
// para que los dos entiendan lo mismo por "actuar en un sitio".

// Servidores de herramientas que manejan un navegador.
const BROWSER_SERVER = /chrome|browser|playwright|puppeteer|devtools|selenium|webdriver/i;
// Herramientas que cambian algo en la página: hacer clic, escribir, enviar, subir.
const BROWSER_WRITE_TOOL = /click|type|fill|press|key|select|upload|drag|drop|evaluate|javascript|script|form_input|submit|check|dialog/i;
// Acciones de la herramienta genérica de pantalla que solo miran.
const BROWSER_LOOK_ACTION = /^(screenshot|scroll|scroll_to|zoom|wait|hover|mouse_move|cursor_position)$/i;
// Herramientas que ejecutan varias acciones de una vez.
const BROWSER_BATCH_TOOL = /batch/i;

// Una acción suelta, por el nombre corto de la herramienta.
function writeByName(name, toolInput) {
  if (/^computer$/i.test(name)) {
    const action = String(toolInput?.action ?? '');
    return BROWSER_LOOK_ACTION.test(action) ? null : `la acción "${action || 'desconocida'}"`;
  }
  return BROWSER_WRITE_TOOL.test(name) ? `la herramienta "${name}"` : null;
}

// Devuelve una frase que describe la acción si cambia algo en una página web.
export function browserWrite(tool, toolInput = {}) {
  // mcp__SERVIDOR__HERRAMIENTA; el servidor puede traer más de una parte.
  const parts = String(tool ?? '').split('__');
  if (parts.length < 3 || parts[0] !== 'mcp') return null;
  const name = parts[parts.length - 1];
  if (!BROWSER_SERVER.test(parts.slice(1, -1).join('__'))) return null;
  if (BROWSER_BATCH_TOOL.test(name) && Array.isArray(toolInput?.actions)) {
    const writes = toolInput.actions.map((item) => writeByName(String(item?.name ?? ''), item?.input)).filter(Boolean);
    return writes.length > 0 ? `${writes.length} de ${toolInput.actions.length} acciones seguidas` : null;
  }
  return writeByName(name, toolInput);
}

function clip(text, max = 90) {
  const flat = String(text).replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}...` : flat;
}

function summaryOf(name, toolInput) {
  if (toolInput?.action_summary) return clip(toolInput.action_summary);
  if (toolInput?.action) return `${toolInput.action}${toolInput.text ? `: ${clip(toolInput.text, 40)}` : ''}`;
  return name;
}

// Lo que se le muestra a la persona al preguntar: qué se va a hacer en el sitio.
export function describeAction(tool, toolInput = {}) {
  const name = String(tool ?? '').split('__').pop();
  if (Array.isArray(toolInput?.actions)) {
    const writes = toolInput.actions.filter((item) => writeByName(String(item?.name ?? ''), item?.input));
    return clip(writes.map((item) => summaryOf(String(item?.name ?? ''), item?.input)).join('; '), 200);
  }
  return summaryOf(name, toolInput);
}

// El nivel de la protección "browser": lo del nivel Local gana a lo del Proyecto.
export function browserLevel(project, local) {
  const level = local?.rules?.browser ?? project?.rules?.browser;
  return ['allow', 'ask', 'deny'].includes(level) ? level : 'allow';
}
