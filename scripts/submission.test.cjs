const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const test = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const source = fs.readFileSync(path.join(__dirname, '../src/utils/submission-session.js'), 'utf8')
const context = {}
vm.createContext(context)
vm.runInContext(source.replace(/^export /gm, ''), context)
function fixture(shared = new Map()) {
  const storage = { getItem: key => shared.get(key), setItem: (key, value) => shared.set(key, value), removeItem: key => shared.delete(key) }
  const options = { storage, hash: text => crypto.createHash('sha256').update(text).digest('hex'), newId: () => crypto.randomBytes(16).toString('hex') }
  return { api: context.createSubmissionCoordinator(options), storage, options, shared }
}
const body = () => ({ formKey: 'audit', originalData: { answer: 'a' } })
const tick = () => new Promise(resolve => setImmediate(resolve))
test('50 concurrent calls share one dispatch and immutable snapshot', async () => {
  const { api } = fixture(); let resolve, calls = 0, sent
  const payload = body()
  const send = data => { calls++; sent = data; return new Promise(r => { resolve = r }) }
  const pending = Array.from({ length: 50 }, () => api.execute('scope', payload, send))
  payload.originalData.answer = 'changed'
  await tick(); assert.equal(calls, 1); assert.equal(sent.originalData.answer, 'a')
  resolve({ data: { id: '1' } }); await Promise.all(pending)
})
test('timeout and page reload preserve the same attempt', async () => {
  const { api, shared } = fixture(); let first
  await assert.rejects(api.execute('scope', body(), async value => { first = value.attemptId; throw new Error('timeout') }))
  const restarted = fixture(shared).api
  await restarted.execute('scope', body(), async value => { assert.equal(value.attemptId, first); return { data: { id: '1' } } })
})
test('unknown result blocks changed payload rather than creating a duplicate', async () => {
  const { api } = fixture()
  await assert.rejects(api.execute('scope', body(), async () => { throw new Error('network') }))
  let calls = 0
  await assert.rejects(api.execute('scope', { ...body(), originalData: { answer: 'changed' } }, async () => { calls++ }))
  assert.equal(calls, 0)
  assert.throws(() => api.reset('scope'))
})
test('confirmed validation failure permits corrected retry', async () => {
  const { api } = fixture(); let first
  await assert.rejects(api.execute('scope', body(), async value => { first = value.attemptId; throw { response: { status: 422 } } }))
  await api.execute('scope', { ...body(), originalData: { answer: 'fixed' } }, async value => {
    assert.notEqual(value.attemptId, first); return { data: {} }
  })
})
test('success is replayed until explicit start-another action', async () => {
  const { api } = fixture(); let calls = 0
  const send = async () => ({ data: { id: ++calls } })
  await api.execute('scope', body(), send); await api.execute('scope', body(), send)
  assert.equal(calls, 1)
  api.reset('scope'); await api.execute('scope', body(), send); assert.equal(calls, 2)
})
test('denied session storage fails before request dispatch', async () => {
  const f = fixture(); f.storage.setItem = () => { throw new Error('storage denied') }
  let calls = 0
  await assert.rejects(f.api.execute('scope', body(), async () => { calls++ }))
  assert.equal(calls, 0)
})
test('post-success storage failure cannot turn accepted write into failure', async () => {
  const f = fixture(); let writes = 0
  const set = f.storage.setItem
  f.storage.setItem = (key, value) => { if (++writes > 1) throw new Error('full'); set(key, value) }
  const response = await f.api.execute('scope', body(), async () => ({ data: { id: 'saved' } }))
  assert.equal(response.data.id, 'saved')
})
test('recovery queries original server receipt without submitting again', async () => {
  const { api } = fixture(); let first
  await assert.rejects(api.execute('scope', body(), async value => { first = value.attemptId; throw new Error('lost response') }))
  const receipt = await api.recover('scope', async key => { assert.equal(key, first); return { data: { id: 'saved' } } })
  assert.equal(receipt.id, 'saved'); api.reset('scope')
})
test('corrupt pending receipt never silently starts another submission', async () => {
  const { api, shared } = fixture(); shared.set('scope', '{')
  let calls = 0; await assert.rejects(api.execute('scope', body(), async () => { calls++ })); assert.equal(calls, 0)
})
test('canonical object key order does not change retry fingerprint', async () => {
  const { api } = fixture(); let first
  await assert.rejects(api.execute('scope', { originalData: { a: 1, b: 2 } }, async value => { first = value.attemptId; throw new Error('timeout') }))
  await api.execute('scope', { originalData: { b: 2, a: 1 } }, async value => { assert.equal(value.attemptId, first); return { data: {} } })
})

const writeSource = fs.readFileSync(path.join(__dirname, '../src/views/form/write/index.vue'), 'utf8')
function writeMethod(expression, signature, globals) {
  const match = writeSource.match(expression)
  assert.ok(match, 'Update extractor when component method layout changes')
  return vm.runInNewContext('(' + signature + '{' + match[1] + '})', globals)
}
test('write page locks before async precheck and preserves the first answer', async () => {
  let release, sent, calls = 0
  const activity = { active: 0 }
  const submit = writeMethod(/async submitForm\(data\) \{([\s\S]*?)\n    \},\n    \/\/ 提交成功/, 'async function(data)', {
    submissionActivity: activity, document: { getElementById: () => ({ innerText: '3' }) },
    publicCreateFormResultRequest: async data => { calls++; sent = data; return { data: { id: 'saved' } } }
  })
  const owner = { submissionPending: false, submitFormData: {}, formKey: 'audit', writeType: 1,
    $refs: { bizProjectForm: { formConf: { formType: 1 } } }, handleSubmitSuccess() {},
    handleSubmitBefore: () => new Promise(resolve => { release = resolve }) }
  const first = submit.call(owner, { formModel: { answer: 'first' } })
  await submit.call(owner, { formModel: { answer: 'second' } })
  assert.equal(activity.active, 1); release(true); await first
  assert.equal(calls, 1); assert.equal(sent.originalData.answer, 'first')
  assert.equal(activity.active, 0); assert.equal(owner.submissionPending, false)
})
test('recovered receipt and duplicate success do not increment device count again', () => {
  let increments = 0
  const success = writeMethod(/handleSubmitSuccess\(resData, submitData = \{\}, recordLocalCount = true\) \{([\s\S]*?)\n    \},/,
    'function(resData, submitData = {}, recordLocalCount = true)', {
      removeFormData() { throw new Error('storage denied') }, saveWriteCount() { increments++ }
    })
  const owner = { writeStatus: 1, submitResult: {}, formKey: 'audit' }
  success.call(owner, { id: 'saved' }, {}, false)
  success.call(owner, { id: 'saved' })
  assert.equal(owner.writeStatus, 2); assert.equal(increments, 0)
})
test('face redirect cache never stores the form password', async () => {
  let cached
  const before = writeMethod(/async handleSubmitBefore\(data\) \{([\s\S]*?)\n    \},\n    \/\/ 处理回调/,
    'async function(data)', { window: { location: { href: 'https://local.invalid/' } },
      getFaceIdentifyUrl: async () => ({ data: 'https://verification.invalid/' }),
      saveTempFormData(value) { cached = value } })
  const owner = { formKey: 'audit', submitFormData: { writePassword: 'fixture-only-secret', originalData: {} },
    $refs: { goodsPay: { openPay: () => false }, bizProjectForm: { getLogicShowData: value => value } } }
  assert.equal(await before.call(owner, { formModel: { face_identify_fixture: {} } }), false)
  assert.equal(cached.writePassword, undefined)
  assert.equal(owner.submitFormData.writePassword, 'fixture-only-secret')
})
