import { i18n } from '@/i18n'
import type { MaterialPreparation, MaterialPreparationItem, MaterialPreparationState } from '@/api/k12-materials'

const states: MaterialPreparationState[] = [
  'ready', 'preparing', 'needs_review', 'failed', 'outcome_unknown', 'stopped',
]

export function materialPreparationSummary(value?: MaterialPreparation): string {
  if (!value) return ''
  const { t } = i18n.global
  const parts = states.flatMap((key) => {
    const count = value.counts[key] ?? 0
    if (!count) return []
    return [t('knowledge.material.count', { count, state: t('knowledge.material.' + key) })]
  })
  // 未生成候选的题目没有可统计的条目，不能用已抽取题数推断整份资料完整。
  if (value.state === 'needs_review' && value.extraction_complete === false) {
    parts.unshift(t('knowledge.material.partial'))
  } else if (value.state !== 'not_prepared' && value.state !== 'ready' && !value.counts[value.state]) {
    parts.unshift(t('knowledge.material.' + value.state))
  }
  return parts.join(' · ')
}

const reasons = new Map([
  ['Shared material has unresolved source dependencies', 'sharedMissing'],
  ['Source question changed after preparation', 'sourceChanged'],
  ['Source pages contain other questions or answers without reliable image regions', 'imageRegion'],
  ['Multiple source images require reliable association', 'imageRegion'],
  ['Source image is unavailable', 'imageIncomplete'],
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

export function preparationReasons(item: MaterialPreparationItem): string[] {
  const messages = new Set<string>()
  for (const reason of [item.reason, ...(item.source_warnings ?? [])]) {
    if (!reason?.trim()) continue
    const key = reasons.get(reason.trim()) ?? 'reviewSource'
    messages.add(i18n.global.t('knowledge.material.' + key))
  }
  return [...messages]
}

// 只替换题包提取器生成的段首标签，普通文档和原始文件保持不变。
export function materialPreview(title: string, content: string): string {
  if (!/\.hexbank$/i.test(title)) return content
  return content.replace(/(^|\n\n)Reference answer: /g, (_, sep: string) =>
    sep + i18n.global.t('knowledge.material.reference'))
}
