const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

function loadClient(request) {
  const timers = new Map()
  const sockets = []
  let nextTimer = 0
  class FakeWebSocket {
    static CONNECTING = 0
    static OPEN = 1
    static CLOSED = 3
    constructor(url) {
      this.url = url
      this.readyState = FakeWebSocket.CONNECTING
      sockets.push(this)
    }
    close() {
      this.readyState = FakeWebSocket.CLOSED
      if (this.onclose) this.onclose()
    }
  }
  const source = fs.readFileSync(path.join(__dirname, '../src/utils/webscoket.js'), 'utf8')
    .replace(/^import .+$/gm, '')
    .replace(/^export /gm, '')
  const context = {
    module: { exports: {} }, request, eventBus: { $emit() {} },
    WebSocket: FakeWebSocket,
    location: { protocol: 'http:', host: 'localhost:8888' },
    process: { env: { VUE_APP_API_ROOT: '/tduck-api' } },
    console: { info() {}, warn() {} },
    setTimeout(callback, delay) {
      timers.set(++nextTimer, { callback, delay })
      return nextTimer
    },
    clearTimeout(id) { timers.delete(id) }
  }
  vm.runInNewContext(source + '\nmodule.exports = { connectWebSocket, disconnectWebSocket };', context)
  return { ...context.module.exports, timers, sockets }
}

test('a missing ticket endpoint stops retries', async () => {
  let requests = 0
  const client = loadClient((options) => {
    requests++
    assert.equal(options.silent, true)
    return Promise.reject({ response: { status: 404 } })
  })
  await client.connectWebSocket()
  assert.equal(requests, 1)
  assert.equal(client.timers.size, 0)
})

test('concurrent connection calls request only one ticket', async () => {
  let resolveTicket
  let requests = 0
  const client = loadClient(() => {
    requests++
    return new Promise((resolve) => { resolveTicket = resolve })
  })
  const first = client.connectWebSocket()
  const second = client.connectWebSocket()
  resolveTicket({ data: 'one-time-ticket' })
  await Promise.all([first, second])
  assert.equal(requests, 1)
  assert.equal(client.sockets.length, 1)
  client.disconnectWebSocket()
})

test('a late ticket cannot reopen a disconnected client', async () => {
  let resolveTicket
  const client = loadClient(() => new Promise((resolve) => { resolveTicket = resolve }))
  const pending = client.connectWebSocket()
  client.disconnectWebSocket()
  resolveTicket({ data: 'expired-lifecycle-ticket' })
  await pending
  assert.equal(client.sockets.length, 0)
  assert.equal(client.timers.size, 0)
})

test('a temporary failure schedules backoff instead of immediate retries', async () => {
  const client = loadClient(() => Promise.reject(new Error('network offline')))
  await client.connectWebSocket()
  assert.equal(client.timers.size, 1)
  assert.equal([...client.timers.values()][0].delay, 5000)
  client.disconnectWebSocket()
  assert.equal(client.timers.size, 0)
})
