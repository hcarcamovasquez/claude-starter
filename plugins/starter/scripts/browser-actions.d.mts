// Tipos de browser-actions.mjs, para el mod que pregunta.
export function browserWrite(tool: unknown, toolInput?: unknown): string | null
export function describeAction(tool: unknown, toolInput?: unknown): string
export function browserLevel(project: unknown, local: unknown): 'allow' | 'ask' | 'deny'
