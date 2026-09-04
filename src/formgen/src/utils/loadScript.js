const pending = new Map()

// Share in-flight loads; retain successful state and allow retry after failure.
export function loadScriptAsync(src) {
  if (pending.has(src)) return pending.get(src)
  const promise = new Promise((resolve, reject) => {
    let script = document.getElementById(src)
    if (script && script.dataset.loaded === 'true') return resolve(script)
    const created = !script
    if (!script) {
      script = document.createElement('script')
      script.src = src
      script.id = src
      script.async = true
    }
    let timer
    const finish = (error) => {
      clearTimeout(timer)
      script.removeEventListener('load', onLoad)
      script.removeEventListener('error', onError)
      if (error) {
        script.remove()
        reject(error)
      } else {
        script.dataset.loaded = 'true'
        resolve(script)
      }
    }
    const onLoad = () => finish()
    const onError = () => finish(new Error('资源加载失败，请重试'))
    script.addEventListener('load', onLoad)
    script.addEventListener('error', onError)
    timer = setTimeout(() => finish(new Error('资源加载超时，请重试')), 20000)
    if (created) document.body.appendChild(script)
  })
  pending.set(src, promise)
  promise.catch(() => pending.delete(src))
  return promise
}

/**
 * 加载一个远程脚本
 * @param {String} src 一个远程脚本
 * @param {Function} callback 回调
 */
function loadScript(src, callback = () => {}) {
  return loadScriptAsync(src).then(
    (script) => callback(null, script),
    (error) => callback(error)
  )
}

/**
 * 顺序加载一组远程脚本
 * @param {Array} list 一组远程脚本
 * @param {Function} cb 回调
 */
export function loadScriptQueue(list, callback = () => {}) {
  // Do not consume the caller's array or continue after a failed dependency.
  return list
    .reduce((previous, src) => previous.then(() => loadScriptAsync(src)), Promise.resolve())
    .then(
      (script) => callback(null, script),
      (error) => callback(error)
    )
}

export default loadScript
