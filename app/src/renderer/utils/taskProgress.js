const ACTIVE_STATUSES = Object.freeze(['running', 'pausing', 'paused', 'stopping'])

const DEFAULT_PROGRESS_CONFIG = Object.freeze({
  mode: 'classic',
  usage: Object.freeze({
    sidebar: 'dot',
    scriptList: 'badge',
    taskRunner: 'classic',
  }),
})

function normalizeKeyPart(value) {
  return String(value || '').trim()
}

function toInt(value) {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : 0
}

function clampPercent(rawValue, fallbackValue = 0) {
  const candidate = Number.isFinite(Number(rawValue)) ? Number(rawValue) : Number(fallbackValue)
  if (!Number.isFinite(candidate)) return 0
  return Math.min(100, Math.max(0, Number(candidate.toFixed(1))))
}

function getStatusLabel(status) {
  const normalized = normalizeKeyPart(status)
  if (normalized === 'pausing') return '暂停中'
  if (normalized === 'paused') return '已暂停'
  if (normalized === 'stopping') return '停止中'
  return '进行中'
}

function buildMetaItems(items = []) {
  return (Array.isArray(items) ? items : [])
    .map(item => String(item || '').trim())
    .filter(Boolean)
}

function buildClassicTaskRunnerProgress(live = {}, isRunning = false) {
  const current = toInt(live?.current)
  const total = toInt(live?.total)
  const completed = toInt(live?.completed || live?.records)
  const statusLabel = getStatusLabel(live?.status)

  if (!isRunning && !isTaskLiveActive(live?.status)) return null
  if (total <= 0 && completed <= 0) return null

  const rawPercent = Number(live?.percent)
  const percentValue = Number.isFinite(rawPercent) && rawPercent > 0
    ? clampPercent(rawPercent)
    : total > 0
      ? clampPercent(((current || completed) / total) * 100)
      : 0

  const main = total > 0
    ? `第 ${Math.max(current || completed, 0)} / ${total} 条`
    : `已抓取 ${completed} 条`

  const batchNo = toInt(live?.batch_no)
  const totalBatches = toInt(live?.total_batches)
  const rowNo = toInt(live?.row_no)
  const targetId = normalizeKeyPart(live?.buyer_id)
  const store = normalizeKeyPart(live?.store)
  const phase = normalizeKeyPart(live?.phase)
  const progressText = normalizeKeyPart(live?.progress_text)
  const batchText = batchNo > 0 && totalBatches > 0 ? `批次 ${batchNo}/${totalBatches}` : ''

  const metaItems = buildMetaItems([
    completed > 0 ? `已完成 ${completed} 条` : '',
    batchText,
    rowNo > 0 ? `源表行 ${rowNo}` : '',
    targetId ? `目标 ${targetId}` : '',
    store,
    phase ? `阶段 ${phase}` : '',
    progressText && progressText !== main ? progressText : '',
  ])

  return {
    title: total > 0 ? '批处理进度' : '执行进度',
    main,
    percentValue,
    percentLabel: total > 0 ? `${percentValue}%` : statusLabel,
    completed,
    completedText: completed > 0 ? `已完成 ${completed} 条` : '',
    batchText,
    rowText: rowNo > 0 ? `源表行 ${rowNo}` : '',
    targetText: targetId ? `目标 ${targetId}` : '',
    storeText: store,
    phaseText: phase ? `阶段 ${phase}` : '',
    indeterminate: total <= 0,
    ariaLabel: total > 0 ? '批处理进度' : '执行进度',
    ariaText: [main, total > 0 ? `${percentValue}%` : statusLabel, ...metaItems].filter(Boolean).join('，'),
    metaItems,
    tracks: [],
    sub: metaItems.join(' · ') || statusLabel,
  }
}

export function isTaskLiveActive(status) {
  return ACTIVE_STATUSES.includes(normalizeKeyPart(status))
}

export function resolveTaskProgressConfig() {
  return DEFAULT_PROGRESS_CONFIG
}

export function isEnhancedProgressTask() {
  return false
}

export function buildTaskOverviewProgress() {
  return null
}

export function buildTaskRunnerProgressSummary({
  live = {},
  liveStatus = '',
  isRunning = false,
} = {}) {
  return buildClassicTaskRunnerProgress({ ...live, status: liveStatus || live?.status }, isRunning)
}
