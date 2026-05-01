import test from 'node:test'
import assert from 'node:assert/strict'

import {
  buildTaskOverviewProgress,
  buildTaskRunnerProgressSummary,
  isEnhancedProgressTask,
  resolveTaskProgressConfig,
} from './taskProgress.js'

test('free edition uses classic progress for all tasks', () => {
  const config = resolveTaskProgressConfig('temu', 'page_snapshot')

  assert.equal(config.mode, 'classic')
  assert.equal(config.usage.taskRunner, 'classic')
  assert.equal(isEnhancedProgressTask('temu', 'page_snapshot'), false)
  assert.equal(buildTaskOverviewProgress('temu', 'page_snapshot', { status: 'running' }), null)
})

test('classic task runner progress summarizes bounded live data', () => {
  const summary = buildTaskRunnerProgressSummary({
    adapterId: 'temu',
    taskId: 'page_snapshot',
    liveStatus: 'running',
    isRunning: true,
    live: {
      status: 'running',
      current: 2,
      total: 4,
      completed: 7,
      row_no: 5,
      buyer_id: 'demo-target',
    },
  })

  assert.equal(summary.title, '批处理进度')
  assert.equal(summary.main, '第 2 / 4 条')
  assert.equal(summary.percentLabel, '50%')
  assert.deepEqual(summary.metaItems, ['已完成 7 条', '源表行 5', '目标 demo-target'])
})
