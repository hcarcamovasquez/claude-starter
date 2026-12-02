export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

export type Figures = {
  model: string
  tokens?: number
  window: number
  percent?: number
  limits: Limit[]
  plan?: string
}

declare module 'claude-code' {
  interface PluginState {
    'usage-band': { figures: Figures | null }
  }
}
