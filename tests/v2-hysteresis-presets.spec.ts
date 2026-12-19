import { describe, expect, it } from 'vitest'
import {
  StyleHysteresisController,
  V2_BUILTIN_ZH_PRESETS,
  resolveStyleSectionOrder,
} from '../src/v2-hysteresis-presets.ts'

describe('dsh-output-styles v2.0 hysteresis & presets', () => {
  it('provides code-review, zh-polish, and executive-brief built-in presets', () => {
    expect(V2_BUILTIN_ZH_PRESETS.map(p => p.id)).toEqual([
      'code-review',
      'zh-polish',
      'executive-brief',
    ])
  })

  it('prevents style flapping via hysteresis and respects session pinning', () => {
    const ctrl = new StyleHysteresisController('default', 2)
    expect(ctrl.propose('code-review')).toEqual({ activeStyle: 'default', switched: false })
    expect(ctrl.propose('code-review')).toEqual({ activeStyle: 'code-review', switched: true })
    ctrl.pin('executive-brief')
    expect(ctrl.propose('zh-polish')).toEqual({ activeStyle: 'executive-brief', switched: false })
    expect(ctrl.propose('zh-polish')).toEqual({ activeStyle: 'executive-brief', switched: false })
  })

  it('maps explicit injectionMode to section order and session freeze flag', () => {
    expect(resolveStyleSectionOrder('prefix')).toEqual({ order: 90, freezeForSession: false })
    expect(resolveStyleSectionOrder('stable-tail')).toEqual({ order: 250, freezeForSession: false })
    expect(resolveStyleSectionOrder('session-frozen')).toEqual({ order: 90, freezeForSession: true })
  })
})
