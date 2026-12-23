import { expect, mock, test } from 'claude-code/testing'

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const
const BAND = {
  plugin: 'limites-restantes',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const
const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('affiche les deux pourcentages restants sur chaque surface', async ($, on) => {
  mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: {} as never,
      rateLimits: [
        { kind: 'five_hour', percentUsed: 23.5, resetsAt: '2099-01-01T00:00:00Z' },
        { kind: 'seven_day', percentUsed: 92, resetsAt: '2099-01-01T00:00:00Z' },
      ],
    },
  }))
  await $.session.start(START)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /^76 % restants$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^8 % restants$/ })).toBeDefined()
    await ui.unmount()
  }
})

test('reste affiché sans relevé, puis revient à 100 % après la remise à zéro', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  let rateLimits: { kind: string; percentUsed: number; resetsAt: string }[] = []
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({
    value: { startedAt: 0, context: {} as never, rateLimits },
  }))
  await $.session.start(START)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^—$/ })).toBeDefined()

  rateLimits = [
    {
      kind: 'five_hour',
      percentUsed: 60,
      resetsAt: new Date(90_000).toISOString(),
    },
  ]
  await clock.advance(60_000)
  expect(await ui.find({ type: 'Text', text: /^40 % restants$/ })).toBeDefined()
  await clock.advance(60_000)
  expect(await ui.find({ type: 'Text', text: /^100 % restants$/ })).toBeDefined()
  await ui.unmount()
})
