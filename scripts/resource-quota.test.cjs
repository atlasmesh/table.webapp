const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'src/formgen/src/utils/resource-quota.js'), 'utf8')
const quota = import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
test('zero quota is exhausted, null and undefined mean unlimited', async () => {
  const { remainingQuota, isQuotaEmpty } = await quota
  assert.equal(remainingQuota(null, 100), null)
  assert.equal(remainingQuota(undefined, 100), null)
  assert.equal(isQuotaEmpty(null, 100), false)
  assert.equal(remainingQuota(0), 0)
  assert.equal(isQuotaEmpty(0), true)
})
test('remaining quotas clamp oversubscription and accept numeric counters', async () => {
  const { remainingQuota } = await quota
  assert.equal(remainingQuota(5, '3'), 2)
  assert.equal(remainingQuota(5, 6), 0)
  assert.equal(remainingQuota(5, 0), 5)
})
test('opening a quota draft never coerces unlimited to zero or changes live configuration', async () => {
  const { copyQuotaDraft } = await quota
  const config = {
    config: {
      options: [
        { value: 'a', quotaSetting: null },
        { value: 'b', quotaSetting: 0 }
      ]
    }
  }
  const draft = copyQuotaDraft(config)
  assert.equal(draft.config.options[0].quotaSetting, undefined)
  assert.equal(draft.config.options[1].quotaSetting, 0)
  draft.config.options[0].quotaSetting = 10
  assert.equal(config.config.options[0].quotaSetting, null)
})
test('all quota controls consume the shared zero/unlimited semantics', () => {
  for (const file of ['TRadioGroup/index.vue', 'TCheckboxGroup/index.vue']) {
    const value = fs.readFileSync(path.join(root, 'src/formgen/src/components/FormItem', file), 'utf8')
    assert.match(value, /:disabled="isQuotaEmpty\(option\)"/)
    assert.doesNotMatch(value, /option\.quotaSetting &&/)
  }
})

function component(file, extras = {}) {
  const text = fs.readFileSync(path.join(root, 'src/formgen/src/components/FormItem', file), 'utf8')
  const script = text
    .match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/^import .*$/gm, '')
    .replace('export default', 'module.exports =')
  const context = { module: { exports: {} }, mixin: {}, ReserveCalendar: {}, ...extras }
  vm.runInNewContext(script, context)
  return context.module.exports
}
test('day reservations emit stable calendar dates, never Date JSON instants', () => {
  const calendar = component('TReserve/index.vue')
  let answer
  calendar.watch.dateValues.handler.call(
    {
      $emit: (name, value) => {
        answer = value
      }
    },
    { 1: new Date(2026, 8, 4), 2: null }
  )
  assert.equal(answer[1], '2026-09-04')
  assert.equal(answer[2], null)
})
test('time reservations require BOTH open weekday and date window, and block zero quota slots', () => {
  const dayjs = require('dayjs')
  const view = component('TReserveTimeRange/ReserveTimeRange.vue', {
    dayjs,
    isSameOrBefore: require('dayjs/plugin/isSameOrBefore'),
    isSameOrAfter: require('dayjs/plugin/isSameOrAfter')
  })
  const state = { chosenDayOfWeek: [5], minDate: dayjs('2026-09-01'), maxDate: dayjs('2026-09-30') }
  assert.equal(view.methods.isDisabled.call(state, dayjs('2026-09-04')), true)
  assert.equal(view.methods.isDisabled.call(state, dayjs('2026-10-02')), false)
  assert.equal(view.methods.isDisabled.call(state, dayjs('2026-09-05')), false)
  assert.equal(
    view.methods.timeIsDisabled.call({ timeRangeList: [{ text: '09:00-10:00', disabled: true }] }, '09:00-10:00'),
    true
  )
})
