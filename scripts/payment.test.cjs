const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = fs.readFileSync('src/utils/payment-session.js', 'utf8').replaceAll('export function', 'function')
const context = { setTimeout, clearTimeout }
vm.createContext(context)
vm.runInContext(source + '\nthis.api={createPaymentSession,serialPoll}', context)
function setup() {
  const map = new Map(); let id = 0
  const session = context.api.createPaymentSession({ storage: { getItem: k => map.get(k), setItem: (k,v) => map.set(k,v), removeItem: k => map.delete(k) }, newId: () => (++id).toString(16).padStart(32,'0') })
  return { session, map }
}
test('timeout and reload retain one opaque order without answers', () => {
  const { session, map } = setup()
  const first = session.begin('form','digest')
  assert.equal(session.begin('form','digest').orderNo,first.orderNo)
  assert.deepEqual(Object.keys(JSON.parse(map.get('form'))).sort(), ['hash','orderNo','state'])
})
test('changed answers and early reset cannot create another charge', () => {
  const { session } = setup(); session.begin('form','original')
  assert.throws(() => session.begin('form','changed'))
  assert.throws(() => session.reset('form'))
})
test('only completed or provider-closed orders can be reset', () => {
  const { session } = setup(); const first=session.begin('form','a')
  session.update('form',first.orderNo,'COMPLETED'); session.reset('form')
  assert.notEqual(session.begin('form','b').orderNo,first.orderNo)
})
test('stale status never overwrites another order', () => {
  const { session }=setup(); const first=session.begin('form','a')
  session.update('form','f'.repeat(32),'COMPLETED')
  assert.equal(session.read('form').state,'NEW')
  session.update('form',first.orderNo,'CLOSED')
  assert.notEqual(session.begin('form','b').orderNo,first.orderNo)
})
test('corrupt storage fails closed', () => {
  const { session,map }=setup(); map.set('form','null')
  assert.throws(() => session.begin('form','a'))
})
test('polling never overlaps and stop ignores late responses', async () => {
  let active=0,max=0,received=0
  const stop=context.api.serialPoll(async()=>{active++;max=Math.max(max,active);await new Promise(r=>setTimeout(r,15));active--;return {}},()=>{received++},1)
  await new Promise(r=>setTimeout(r,40));stop();const before=received
  await new Promise(r=>setTimeout(r,30));assert.equal(max,1);assert.equal(received,before)
})
test('terminal state stops subsequent polling', async () => {
  let requests=0
  context.api.serialPoll(async()=>{requests++;return {}},()=>false,1)
  await new Promise(r=>setTimeout(r,15));assert.equal(requests,1)
})
