import { i18n } from '@/i18n'
import type { MaterialPreparation, MaterialPreparationState } from '@/api/k12-materials'

const states: MaterialPreparationState[] = [
  'ready', 'preparing', 'needs_review', 'failed', 'outcome_unknown', 'stopped',
]

export function materialPreparationSummary(value?: MaterialPreparation): string {
  if (!value) return ''
  const { t } = i18n.global
  return states.flatMap((key) => {
    const count = value.counts[key] ?? 0
    if (!count) return []
    return [t('knowledge.material.count', { count, state: t('knowledge.material.' + key) })]
  }).join(' · ')
}

const reasons = new Map([
  ['No independent executable verification', 'noCheck'],
  ['Independent verification evidence is incomplete', 'incomplete'],
  ['Answer asset is no longer available', 'expired'],
  ['Source image interpretation is incomplete', 'imageIncomplete'],
  ['Execution requires reconciliation', 'reconcile'],
  ['Material model request was not sent', 'unsent'],
  ['Model-based material preparation is not available', 'noModel'],
  ['Foreground work has priority', 'foreground'],
  ['Material recovery plan is no longer current', 'stale'],
])

export function preparationReason(reason: string): string {
  const key = reasons.get(reason)
  return key ? i18n.global.t('knowledge.material.' + key) : reason
}

// 只替换题包提取器生成的段首标签，普通文档和原始文件保持不变。
export function materialPreview(title: string, content: string): string {
  if (!/\.hexbank$/i.test(title)) return content
  return content.replace(/(^|\n\n)Reference answer: /g, (_, sep: string) =>
    sep + i18n.global.t('knowledge.material.reference'))
}
