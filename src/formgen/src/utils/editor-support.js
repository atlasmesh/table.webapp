export function editorText(value) {
  return value == null ? '' : String(value)
}

export function bindEditor(component, editor, save = false) {
  editor.setContent(editorText(component.value))
  const unwatch = component.$watch('value', (value) => {
    const content = editorText(value)
    if (content !== editor.getContent()) editor.setContent(content)
  })
  const change = () => {
    if (save) editor.save()
    component.$emit('input', editor.getContent())
  }
  const blur = () => component.$emit('blur')
  editor.on('change keyup undo redo', change)
  editor.on('blur', blur)
  return () => {
    unwatch()
    editor.off('change keyup undo redo', change)
    editor.off('blur', blur)
  }
}

export function uploadEditorFile(file, options, success, failure) {
  let completed = false
  const fail = (message) => {
    if (completed) return
    completed = true
    failure(message)
  }
  try {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', options.url)
    xhr.timeout = 30000
    xhr.withCredentials = false
    Object.entries(options.headers || {}).forEach(([key, value]) => {
      if (key && key !== 'null' && key !== 'undefined' && value) xhr.setRequestHeader(key, value)
    })
    xhr.onerror = () => fail('上传失败，请检查网络后重试')
    xhr.ontimeout = () => fail('上传超时，请重试')
    xhr.onabort = () => fail('上传已取消')
    xhr.onload = () => {
      if (completed) return
      if (xhr.status < 200 || xhr.status >= 300) return fail(`上传失败（HTTP ${xhr.status}）`)
      let result
      try {
        result = JSON.parse(xhr.responseText)
      } catch (error) {
        return fail('上传失败：服务器返回格式异常')
      }
      if (
        !result ||
        (result.code != null && result.code !== 200) ||
        typeof result.data !== 'string' ||
        !result.data.trim()
      ) {
        return fail('上传失败：服务器未返回有效文件地址')
      }
      completed = true
      success(result.data)
    }
    const data = new FormData()
    data.append('file', file, file.name || 'image.png')
    xhr.send(data)
    return xhr
  } catch (error) {
    fail('上传失败，请重试')
  }
}

export function uploadHeaders(token, name = 'Authorization') {
  const headers = {}
  if (token) headers[name || 'Authorization'] = token
  const tenant = localStorage.getItem('TENANT_CODE') || process.env.VUE_APP_TENANT_CODE
  if (tenant && tenant !== 'null' && tenant !== 'undefined') headers['X-Tenant-Code'] = tenant
  return headers
}
