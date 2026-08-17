import hasRole from './permission/hasRole'
import hasPermi from './permission/hasPermi'
import dialogDrag from './dialog/drag'
import enterNumber from './tools/enterNumber'
import focus from './tools/focus'
import preventReClick from './tools/preventReClick'

const install = function (Vue) {
  Vue.directive('hasRole', hasRole)
  Vue.directive('hasPermi', hasPermi)
  Vue.directive('dialogDrag', dialogDrag)
  Vue.directive('enterNumber', enterNumber)
  Vue.directive('focus', focus)
  Vue.directive('reClick', preventReClick)
}

if (window.Vue) {
  window['hasRole'] = hasRole
  window['hasPermi'] = hasPermi
  window['dialogDrag'] = dialogDrag
  Vue.use(install) // eslint-disable-line
}

export default install
