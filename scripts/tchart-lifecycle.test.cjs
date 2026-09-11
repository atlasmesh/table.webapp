const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

test('TChart defers ECharts initialization until its container is measurable', () => {
  const chart = read('src/views/components/TChart/index.vue')
  const initBody = chart.match(/init\(option\) \{([\s\S]*?)\n    \},\n    initOptionsWatcher/)[1]

  assert.match(chart, /this\.bindResizeObserver\(\)\s+this\.scheduleInit\(\)/)
  assert.match(initBody, /if \(!this\.isMeasurable\(\)\)/)
  assert.ok(initBody.indexOf('if (!this.isMeasurable())') < initBody.indexOf('echarts.init'))
  assert.match(chart, /this\.\$el\.clientWidth > 0 && this\.\$el\.clientHeight > 0/)
  assert.match(chart, /new ResizeObserver\(this\.__resizeHandler\)/)
})

test('TChart cleans up scheduled work, observers and ECharts instances', () => {
  const chart = read('src/views/components/TChart/index.vue')

  assert.match(chart, /beforeDestroy\(\) \{\s*this\.destroy\(\)/)
  assert.match(chart, /cancelAnimationFrame\(this\.__initFrame\)/)
  assert.match(chart, /this\.__resizeObserver\.disconnect\(\)/)
  assert.match(chart, /this\.__resizeHandler\.cancel\(\)/)
  assert.match(chart, /if \(!chart\.isDisposed\(\)\) chart\.dispose\(\)/)
})

test('statistics charts use a registered theme and current ECharts label syntax', () => {
  const chart = read('src/views/components/TChart/index.vue')
  const analysis = read('src/views/form/statistics/analysis.vue')
  const statistics = read('src/views/form/statistics/index.vue')

  assert.match(chart, /const DEFAULT_THEME_NAME = 'tduck-echarts-theme'/)
  assert.match(chart, /echarts\.registerTheme\(DEFAULT_THEME_NAME, theme\)/)
  assert.doesNotMatch(chart, /width:\s*600px/)
  assert.match(chart, /width:\s*100%/)
  assert.doesNotMatch(analysis, /label:\s*\{\s*normal:/)
  assert.match(analysis, /class="analysis-content-grid"/)
  assert.match(statistics, /<el-tab-pane label="数据分析" name="analysis" lazy>/)
})
