import axios from 'axios'
import { Message, Notification } from 'element-ui'
import store from '@/store'
import { getToken, removeToken } from '@/utils/auth'
import Verification from '@/components/verifition/verification'
import router from '@/router/index'

let redirectingToLogin = false
function expireAuthentication() {
  if (redirectingToLogin || !getToken()) return
  redirectingToLogin = true
  removeToken()
  store.dispatch('FedLogOut').finally(() => {
    if (router.currentRoute.path !== '/login') {
      location.assign(`/login?redirect=${encodeURIComponent(router.currentRoute.fullPath)}`)
    } else {
      redirectingToLogin = false
    }
  })
}

let errorCode = {
  401: '认证失败，无法访问系统资源',
  403: '当前操作没有权限',
  404: '访问资源不存在',
  default: '系统未知错误，请反馈给管理员'
}

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const request = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: process.env['VUE_APP_API_ROOT'],
  // 超时
  timeout: 30000
})
// request拦截器
request.interceptors.request.use(
  (config) => {
    const tenantCode = localStorage.getItem('TENANT_CODE') || process.env['VUE_APP_TENANT_CODE']
    if (tenantCode && tenantCode !== 'undefined' && tenantCode !== 'null') {
      config.headers['X-Tenant-Code'] = tenantCode
    }
    let token = getToken()
    if (token) {
      config.headers['Authorization'] = 'Bearer ' + token // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
      let url = config.url + '?'
      for (const propName of Object.keys(config.params)) {
        const value = config.params[propName]
        var part = encodeURIComponent(propName) + '='
        if (value !== null && typeof value !== 'undefined') {
          if (typeof value === 'object') {
            for (const key of Object.keys(value)) {
              let params = propName + '[' + key + ']'
              var subPart = encodeURIComponent(params) + '='
              url += subPart + encodeURIComponent(value[key]) + '&'
            }
          } else {
            url += part + encodeURIComponent(value) + '&'
          }
        }
      }
      url = url.slice(0, -1)
      config.params = {}
      config.url = url
    }
    return config
  },
  (error) => {
    console.log(error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  async (res) => {
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default']
    if (res.config.silent && code !== 200) {
      const error = new Error(msg)
      error.response = { ...res, status: code }
      return Promise.reject(error)
    }
    if (code === 401) {
      // 登录过期还是没登录
      // let msg = getToken()
      //   ? '登录状态已过期，您可以继续留在该页面，或者重新登录'
      //   : '您尚未登录，可以继续留在该页面，或者去登录'
      // MessageBox.confirm(msg, '系统提示', {
      //   confirmButtonText: getToken() ? '重新登录' : '登录',
      //   cancelButtonText: '取消'
      // })
      //   .then(() => {
      //
      //   })
      //   .catch(() => {})
      expireAuthentication()
      return Promise.reject(new Error('登录已失效，请重新登录'))
    } else if (code === 500) {
      Message({
        message: msg,
        type: 'error'
      })
      return Promise.reject(new Error(msg))
    } else if (code === 510) {
      return res.data
    } else if (code === 416) {
      // 需要滑动验证
      let result = {}
      await Verification().then(
        async (value) => {
          if (!res.config.params) {
            res.config.params = {}
          }
          res.config.params.slideCode = value
          if (res.config.data) {
            res.config.data = JSON.parse(res.config.data)
          }
          result = await request.request(res.config)
        },
        (error) => {
          console.log(error)
          return Promise.reject('error')
        }
      )
      return Promise.resolve(result)
    } else if (code === 410) {
      // 当前url包含 license 就不在跳转
      if (location.href.indexOf('license') > -1) {
        return Promise.reject('error')
      }
      location.href = `/license`
    } else if (code !== 200) {
      Notification.error({
        title: msg
      })
      return Promise.reject('error')
    } else {
      return res.data
    }
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      const isLoginRequest = error.config && error.config.url === '/login'
      if (isLoginRequest) {
        const responseMessage = error.response.data && error.response.data.msg
        Message({
          message: responseMessage || '账号、密码或企业代码不正确',
          type: 'error',
          duration: 3000
        })
        return Promise.reject(error)
      }
      expireAuthentication()
      return Promise.reject(error)
    }
    const silent = Boolean(error.config && error.config.silent)
    if (!silent) {
      console.log('err' + error)
    }
    const responseMessage = error.response && error.response.data && error.response.data.msg
    let { message } = error
    if (responseMessage) {
      message = responseMessage
    } else if (message == 'Network Error') {
      message = '后端接口连接异常'
    } else if (message.includes('timeout')) {
      message = '系统接口请求超时'
    } else if (message.includes('Request failed with status code')) {
      message = '系统接口' + message.substr(message.length - 3) + '异常'
    }
    if (!silent) {
      Message({
        message: message,
        type: 'error',
        duration: 1 * 1000
      })
    }
    return Promise.reject(error)
  }
)

export default request
