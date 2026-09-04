// Persist only an opaque order capability and digest, never answers or credentials.
export function createPaymentSession({ storage, newId }) {
  function read(scope) {
    const raw = storage.getItem(scope)
    if (!raw) return null
    let record
    try {
      record = JSON.parse(raw)
    } catch (_) {
      throw new Error('支付凭证损坏，请联系管理员核对原订单')
    }
    if (!record || !/^[a-f0-9]{32}$/.test(record.orderNo) || typeof record.hash !== 'string')
      throw new Error('支付凭证损坏，请联系管理员核对原订单')
    return record
  }
  return {
    read,
    begin(scope, hash) {
      let record = read(scope)
      if (record && record.state !== 'CLOSED' && record.hash !== hash)
        throw new Error('原支付订单尚未处理，请先核对原订单，不要修改后再次付款')
      if (!record || record.state === 'CLOSED') record = { orderNo: newId(), hash, state: 'NEW' }
      storage.setItem(scope, JSON.stringify(record)) // fail closed before dispatch
      return record
    },
    update(scope, orderNo, state) {
      const record = read(scope)
      if (record && record.orderNo === orderNo) {
        record.state = state
        storage.setItem(scope, JSON.stringify(record))
      }
    },
    reset(scope) {
      const record = read(scope)
      if (record && !['COMPLETED', 'CLOSED'].includes(record.state)) throw new Error('原订单尚未结束，请勿再次付款')
      storage.removeItem(scope)
    },
    rejectBeforeCheckout(scope, orderNo) {
      const record = read(scope)
      if (record && record.orderNo === orderNo && record.state === 'NEW') storage.removeItem(scope)
    }
  }
}

// Start the next poll only after the previous request settles; stop invalidates late responses.
export function serialPoll(fetch, receive, delay = 3000) {
  let stopped = false
  let timer
  async function tick() {
    try {
      const value = await fetch()
      if (!stopped && receive(value) === false) stopped = true
    } catch (_) {
      /* uncertain result: keep the original order and retry */
    }
    if (!stopped) timer = setTimeout(tick, delay)
  }
  tick()
  return () => {
    stopped = true
    clearTimeout(timer)
  }
}
