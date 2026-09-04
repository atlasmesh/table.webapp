// Framework-independent attempt coordinator. Never rotate an UNKNOWN attempt on retry.
export function stableJson(value) {
  if (Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']'
  if (value && typeof value === 'object') {
    return (
      '{' +
      Object.keys(value)
        .sort()
        .filter((key) => value[key] !== undefined)
        .map((key) => JSON.stringify(key) + ':' + stableJson(value[key]))
        .join(',') +
      '}'
    )
  }
  return JSON.stringify(value)
}
export function createSubmissionCoordinator({ storage, hash, newId }) {
  const running = new Map()
  function read(scope) {
    const value = storage.getItem(scope)
    if (!value) return null
    try {
      const record = JSON.parse(value)
      if (!/^[A-Za-z0-9_-]{32,64}$/.test(record.attemptId) || typeof record.hash !== 'string') throw new Error()
      return record
    } catch (_) {
      throw new Error('提交凭证缓存损坏，请联系管理员核对上次结果后再提交')
    }
  }
  function execute(scope, input, send, retainSuccess = true) {
    const body = JSON.parse(JSON.stringify(input))
    const fingerprint = hash(
      stableJson({ answers: body.originalData, managed: Boolean(body.managed), params: body.params || null })
    )
    const active = running.get(scope)
    if (active) {
      if (active.hash !== fingerprint) return Promise.reject(new Error('提交正在进行，请勿修改后重复提交'))
      return active.promise
    }
    const promise = Promise.resolve()
      .then(async () => {
        let record = read(scope)
        if (record && record.state === 'complete') {
          if (retainSuccess) return { code: 200, data: record.result, success: true }
          record = null
        }
        if (record && record.hash !== fingerprint)
          throw new Error('上次结果尚未确认，请保持原答案重试，不要重新创建提交')
        if (!record) record = { attemptId: newId(), hash: fingerprint, state: 'pending' }
        storage.setItem(scope, JSON.stringify(record))
        body.attemptId = record.attemptId
        try {
          const result = await send(body)
          record.state = 'complete'
          record.result = result.data
          try {
            storage.setItem(scope, JSON.stringify(record))
          } catch (_) {
            /* server receipt remains authoritative */
          }
          return result
        } catch (error) {
          const status = error && error.response && error.response.status
          if ([400, 401, 403, 404, 413, 422].includes(status)) {
            try {
              storage.removeItem(scope)
            } catch (_) {
              /* remain conservative */
            }
          }
          throw error
        }
      })
      .finally(() => running.delete(scope))
    running.set(scope, { promise, hash: fingerprint })
    return promise
  }
  return {
    execute,
    read,
    async recover(scope, lookup) {
      if (running.has(scope)) return null
      const record = read(scope)
      if (!record) return null
      const result = await lookup(record.attemptId)
      if (!result.data) return null
      record.state = 'complete'
      record.result = result.data
      try {
        storage.setItem(scope, JSON.stringify(record))
      } catch (_) {
        /* keep server success */
      }
      return result.data
    },
    reset(scope) {
      if (running.has(scope)) throw new Error('提交尚未完成')
      const record = read(scope)
      if (record && record.state !== 'complete') throw new Error('上次结果尚未确认，不能开始新的提交')
      storage.removeItem(scope)
    }
  }
}
