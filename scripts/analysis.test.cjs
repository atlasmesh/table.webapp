const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const root = path.join(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'src/views/form/statistics/analysis-data.js'), 'utf8')
const context = { module: { exports: {} } }
vm.runInNewContext(source.replace(/^export /gm, '') + '\nmodule.exports = { normalizeAnalysisItem, analysisTableRows }', context)
const { normalizeAnalysisItem, analysisTableRows } = context.module.exports

test('empty and legacy null analysis render empty rows', () => {
  for (const item of [null, undefined, {}, { fieldName: null, data: null, map: null }]) {
    assert.equal(analysisTableRows(item).length, 0)
    assert.equal(normalizeAnalysisItem(item).data.length, 0)
  }
})

test('zero, missing, invalid and negative counts never produce NaN percentages', () => {
  const rows = analysisTableRows({ fieldName: ['A', 'B', 'C', 'D', 'E'], data: [0, null, 'invalid', -1] })
  assert.equal(rows.length, 5)
  assert.ok(rows.every((row) => row.data === 0 && row.proportion === '0.00%'))
})

test('numeric strings add numerically and map-only responses are supported', () => {
  const rows = analysisTableRows({ fieldName: ['A', 'B'], data: ['3', '1'] })
  assert.equal(rows[0].proportion, '75.00%')
  assert.equal(rows[1].proportion, '25.00%')
  const mapOnly = normalizeAnalysisItem({ map: { A: 3, B: 1 }, chartType: 'line' })
  assert.equal(mapOnly.data[0], 3)
  assert.equal(mapOnly.chartType, 'line')
  const proto = normalizeAnalysisItem({ fieldName: ['__proto__'], data: [2] })
  assert.equal(proto.map.__proto__, 2)
})

function component(request) {
  const vue = fs.readFileSync(path.join(root, 'src/views/form/statistics/analysis.vue'), 'utf8')
  const script = vue.match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/^import .+$/gm, '').replace('export default', 'module.exports =')
  const ctx = { module: { exports: {} }, TChart: {}, normalizeAnalysisItem, analysisTableRows,
    getFormAnalysisRequest: request, console: { error() {} } }
  vm.runInNewContext(script, ctx)
  const options = ctx.module.exports
  return { ...options.data(), ...options.methods, $route: { query: { key: 'test' } } }
}

test('API null items normalize before rendering and all chart types tolerate null data', async () => {
  const page = component(async () => ({ data: [null, { label: 'Choice', data: null, fieldName: null, map: null }] }))
  await page.getData()
  assert.equal(page.list.length, 1)
  assert.equal(page.list[0].data.length, 0)
  for (const chartType of ['pie', 'bar', 'line']) {
    const chart = page.getCharData({ chartType, data: null, fieldName: null, map: null })
    assert.equal(chart.series[0].data.length, 0)
  }
})

test('request failures and invalid responses display an error instead of rejecting mounted hook', async () => {
  for (const request of [async () => { throw new Error('HTTP 500') }, async () => ({ data: {} })]) {
    const page = component(request)
    await page.getData()
    assert.equal(page.list.length, 0)
    assert.ok(page.loadError)
  }
  const page = component(async () => ({ data: null }))
  await page.getData()
  assert.equal(page.list.length, 0)
  assert.equal(page.loadError, '')
})

test('TinyMCE iframe cleanup uses pagehide while preserving beforeunload handling', () => {
  const vendor = fs.readFileSync(path.join(root, 'public/tinymce/tinymce.min.js'), 'utf8')
  new vm.Script(vendor)
  const statement = 'n.addEventListener("pagehide",function(){yi()},!1)'
  assert.equal(vendor.split(statement).length - 1, 1)
  assert.ok(!vendor.includes('n.addEventListener("unload",function(){yi()},!1)'))
  assert.ok(vendor.includes('window.addEventListener("beforeunload",Tx)'))
  let cleanups = 0
  const events = new Map()
  vm.runInNewContext(statement, { n: { addEventListener: (event, callback) => events.set(event, callback) }, yi: () => cleanups++ })
  events.get('pagehide')()
  assert.equal(cleanups, 1)
})

test('email username validation targets username, not port', () => {
  const vue = fs.readFileSync(path.join(root, 'src/views/system/config/envconfig.vue'), 'utf8')
  assert.match(vue, /label="用户名"\s+prop="username"/)
})
