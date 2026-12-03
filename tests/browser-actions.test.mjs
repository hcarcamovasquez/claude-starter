import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browserWrite, describeAction, browserLevel } from '../plugins/starter/scripts/browser-actions.mjs';

test('navegador: mirar no cuenta como actuar', () => {
  assert.equal(browserWrite('mcp__claude-in-chrome__computer', { action: 'screenshot' }), null);
  assert.equal(browserWrite('mcp__claude-in-chrome__read_page', {}), null);
  assert.equal(browserWrite('mcp__claude-in-chrome__navigate', { url: 'https://example.com' }), null);
  assert.equal(browserWrite('mcp__otro-servidor__click', {}), null);
  assert.equal(browserWrite('Bash', { command: 'ls' }), null);
});

test('navegador: hacer clic, escribir y llenar formularios sí cuenta', () => {
  assert.ok(browserWrite('mcp__claude-in-chrome__computer', { action: 'left_click' }));
  assert.ok(browserWrite('mcp__claude-in-chrome__form_input', {}));
  assert.ok(browserWrite('mcp__playwright__browser_click', {}));
});

test('navegador: un servidor con nombre de varias partes se reconoce', () => {
  assert.ok(browserWrite('mcp__remote-devices__Claude_Browser__computer', { action: 'type' }));
  assert.equal(browserWrite('mcp__remote-devices__Claude_Browser__computer', { action: 'zoom' }), null);
});

test('navegador: varias acciones seguidas cuentan si alguna cambia algo', () => {
  const looks = { actions: [{ name: 'navigate', input: { url: 'x' } }, { name: 'computer', input: { action: 'screenshot' } }] };
  const acts = { actions: [...looks.actions, { name: 'computer', input: { action: 'left_click', action_summary: 'Envía el formulario' } }] };
  assert.equal(browserWrite('mcp__claude-in-chrome__browser_batch', looks), null);
  assert.equal(browserWrite('mcp__claude-in-chrome__browser_batch', acts), '1 de 3 acciones seguidas');
  assert.equal(describeAction('mcp__claude-in-chrome__browser_batch', acts), 'Envía el formulario');
});

test('navegador: la descripción usa el resumen de la acción y se recorta', () => {
  assert.equal(describeAction('mcp__claude-in-chrome__computer', { action: 'left_click', action_summary: 'Abre el menú' }), 'Abre el menú');
  assert.equal(describeAction('mcp__claude-in-chrome__computer', { action: 'type', text: 'hola' }), 'type: hola');
  assert.equal(describeAction('mcp__claude-in-chrome__form_input', {}), 'form_input');
  assert.ok(describeAction('mcp__x-browser__computer', { action_summary: 'a'.repeat(300) }).length <= 93);
});

test('navegador: el nivel Local gana, y sin configurar queda apagada', () => {
  assert.equal(browserLevel(undefined, undefined), 'allow');
  assert.equal(browserLevel({ rules: { browser: 'ask' } }, undefined), 'ask');
  assert.equal(browserLevel({ rules: { browser: 'ask' } }, { rules: { browser: 'deny' } }), 'deny');
  assert.equal(browserLevel({ rules: { browser: 'cualquiera' } }, undefined), 'allow');
});
