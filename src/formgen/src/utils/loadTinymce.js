import loadScript from './loadScript'
import ELEMENT from 'element-ui'

let tinymceObj

export default function loadTinymce(cb) {
  const tinymceUrl = window.origin + '/tinymce/tinymce.min.js?v=5.10.0-pagehide-20260904'

  if (tinymceObj) {
    cb(tinymceObj)
    return
  }

  const loading = ELEMENT.Loading.service({
    fullscreen: true,
    lock: true,
    text: '富文本资源加载中...',
    spinner: 'el-icon-loading',
    background: 'rgba(255, 255, 255, 0.5)'
  })

  return loadScript(tinymceUrl, (error) => {
    loading.close()
    if (error || !window.tinymce) {
      ELEMENT.Message.error('富文本资源加载失败，请刷新页面重试')
      cb(null)
      return
    }
    tinymceObj = window.tinymce
    cb(tinymceObj)
  })
}
