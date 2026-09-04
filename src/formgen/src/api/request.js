import axios from 'axios'
import { Message, MessageBox } from 'element-ui'

const request = axios.create({
  timeout: 30000,
  responseType: 'json',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json'
  }
})

// request 拦截器
request.interceptors.request.use(
  (config) => {
    const { headers } = config
    const tenantCode = localStorage.getItem('TENANT_CODE') || process.env['VUE_APP_TENANT_CODE']
    if (tenantCode && tenantCode !== 'undefined' && tenantCode !== 'null') {
      headers['X-Tenant-Code'] = tenantCode
    }
    // 动态baseURL
    const baseUrl = getBaseUrl()
    config.url = baseUrl + config.url
    // 获取并设置token
    const token = localStorage.getItem(ACCESS_TOKEN)
    if (token) headers[localStorage.getItem(ACCESS_TOKEN_NAME)] = token
    return config
  },
  (error) => Promise.reject(error)
)

// response 拦截器
// eslint-disable-next-line consistent-return
request.interceptors.response.use(
  (res) => {
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200
    const msg = res.data.msg || 'error'
    // 获取错误信息
    if (code === 401) {
      MessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
        confirmButtonText: '重新登录',
        cancelButtonText: '取消'
      })
        .then(() => {
          location.href = '/index'
        })
        .catch(() => {})
    } else if (code === 500) {
      Message({
        message: msg,
        type: 'error'
      })
      return Promise.reject(new Error(msg))
    }
    return Promise.resolve(res.data)
  },
  (error) => {
    console.log(error)
    return Promise.reject(error)
  }
)

const BASE_URL = 'BASE_URL'
const ACCESS_TOKEN = 'ACCESS_TOKEN'
const ACCESS_TOKEN_NAME = 'ACCESS_TOKEN_NAME'

function getBaseUrl() {
  const raw = localStorage.getItem(BASE_URL)
  if (!raw) {
    return '/tduck-api'
  }
  const value = raw.trim()
  if (!value || value === 'null' || value === 'undefined') {
    return '/tduck-api'
  }
  return value
}

export { getBaseUrl, request, BASE_URL, ACCESS_TOKEN_NAME, ACCESS_TOKEN }
