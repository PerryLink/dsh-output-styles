/**
 * v2.0 P0 style hysteresis, built-in Chinese presets, and explicit `injectionMode`
 * for `dsh-output-styles`:
 * - Session-level hysteresis/pinning prevents style flapping when tools alternate.
 * - Built-in high-frequency Chinese styles: `code-review`, `zh-polish`, `executive-brief`.
 * - Explicit `injectionMode: 'prefix' | 'stable-tail' | 'session-frozen'` preserving
 *   prompt cache stability without unverified blind defaults.
 *
 * @module dsh-output-styles/v2-hysteresis-presets
 */

export type InjectionMode = 'prefix' | 'stable-tail' | 'session-frozen'

export interface BuiltinStylePreset {
  readonly id: string
  readonly title: string
  readonly prompt: string
  readonly maxTokensHint: number
}

export const V2_BUILTIN_ZH_PRESETS: readonly BuiltinStylePreset[] = [
  {
    id: 'code-review',
    title: '代码评审（缺陷分级 + 最小复现 + 修复 Diff）',
    prompt: '按严重级别（Blocker/Major/Minor）列出缺陷，每条给出最小复现条件与精确修复 Diff，跳过客套与复述。',
    maxTokensHint: 120,
  },
  {
    id: 'zh-polish',
    title: '中文润色（去翻译腔 + 保术语 + 改动说明）',
    prompt: '直接输出润色后的自然中文成稿，消除翻译腔并保留专业术语，文末用 3 条以内要点说明核心改动。',
    maxTokensHint: 120,
  },
  {
    id: 'executive-brief',
    title: '管理层简报（结论先行 + 指标表 + 行动项）',
    prompt: '首段直接给出核心结论与决策建议，随后用紧凑指标表呈现关键数据，最后列明负责人与时间节点的行动项。',
    maxTokensHint: 120,
  },
]

/** Session-level hysteresis controller preventing rapid style flapping across turns. */
export class StyleHysteresisController {
  private activeStyle: string
  private pinned = false
  private candidateStyle: string | null = null
  private candidateStreak = 0

  constructor(
    initialStyle: string,
    private readonly switchThreshold = 2,
  ) {
    this.activeStyle = initialStyle
  }

  pin(styleId: string): void {
    this.activeStyle = styleId
    this.pinned = true
    this.candidateStyle = null
    this.candidateStreak = 0
  }

  unpin(): void {
    this.pinned = false
  }

  /** Propose a rule-matched style; only switches after `switchThreshold` consecutive matches unless pinned. */
  propose(matchedStyle: string): { readonly activeStyle: string; readonly switched: boolean } {
    if (this.pinned || matchedStyle === this.activeStyle) {
      this.candidateStyle = null
      this.candidateStreak = 0
      return { activeStyle: this.activeStyle, switched: false }
    }
    if (this.candidateStyle === matchedStyle) {
      this.candidateStreak += 1
    } else {
      this.candidateStyle = matchedStyle
      this.candidateStreak = 1
    }
    if (this.candidateStreak >= this.switchThreshold) {
      this.activeStyle = matchedStyle
      this.candidateStyle = null
      this.candidateStreak = 0
      return { activeStyle: this.activeStyle, switched: true }
    }
    return { activeStyle: this.activeStyle, switched: false }
  }
}

/** Resolve effective style section placement order for a given `injectionMode`. */
export function resolveStyleSectionOrder(mode: InjectionMode, baseOrder = 90): {
  readonly order: number
  readonly freezeForSession: boolean
} {
  if (mode === 'stable-tail') return { order: 250, freezeForSession: false }
  if (mode === 'session-frozen') return { order: baseOrder, freezeForSession: true }
  return { order: baseOrder, freezeForSession: false }
}
