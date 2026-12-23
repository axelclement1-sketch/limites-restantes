/** Pourcentage restant (0 à 100, entier) ; null tant qu'aucun relevé n'existe. */
export type Remaining = { fiveHour: number | null; week: number | null }

declare module 'claude-code' {
  interface PluginState {
    'limites-restantes': { remaining: Remaining }
  }
}
