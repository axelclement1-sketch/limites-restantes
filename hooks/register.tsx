import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import type { Remaining } from '../types'

const EMPTY: Remaining = { fiveHour: null, week: null }
const remaining = atom(
  { plugin: 'limites-restantes', key: 'remaining' } as const,
  EMPTY,
)

function left(
  limits: readonly SessionRateLimit[],
  kind: string,
  now: number,
): number | null {
  const limit = limits.find(one => one.kind === kind)

  if (!limit) {
    return null
  }

  // Le relevé date de la dernière réponse : passé la remise à zéro, il est périmé.
  if (limit.resetsAt && Date.parse(limit.resetsAt) <= now) {
    return 100
  }

  // Arrondi vers le bas, pour ne jamais annoncer plus que ce qui reste.
  return Math.max(0, Math.min(100, Math.floor(100 - limit.percentUsed)))
}

async function refresh($: EngineInterface, limits?: readonly SessionRateLimit[]) {
  const known = limits ?? (await $.session.usage()).rateLimits
  const now = await $.clock.now()
  const fresh: Remaining = {
    fiveHour: left(known, 'five_hour', now),
    week: left(known, 'seven_day', now),
  }
  const shown = await read($, remaining)

  if (shown.fiveHour !== fresh.fiveHour || shown.week !== fresh.week) {
    await update($, remaining, () => fresh)
  }
}

function color(percent: number) {
  return percent <= 10 ? 'error' : percent <= 25 ? 'warning' : 'success'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await refresh($)
    // Rattrape une remise à zéro survenue pendant que la session est inactive.
    $.clock.every(60_000, () => void refresh($))

    return started
  })

  on('session.measure', async ($, e, next) => {
    await refresh($, e.rateLimits)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // Un sondage de Claude Code occupe ce même emplacement : on lui cède la place.
    if (e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const { fiveHour, week } = await read($, remaining)
    const isTerminal = e.surface === 'terminal'

    const gauge = (label: string, percent: number | null) => (
      <Box gap={1} alignItems="center">
        <Text dimColor>{label}</Text>
        <Box
          width={10}
          height={isTerminal ? 1 : 0.3}
          backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
        >
          {percent !== null && percent > 0 && (
            <Box
              width={`${percent}%`}
              height={isTerminal ? 1 : 0.3}
              backgroundColor={color(percent)}
            />
          )}
        </Box>
        <Text tabular>{percent === null ? '—' : `${percent} % restants`}</Text>
      </Box>
    )

    return (
      <Box columnGap={3} flexWrap="wrap">
        {gauge('5 heures', fiveHour)}
        {gauge('Semaine', week)}
      </Box>
    )
  })
}
