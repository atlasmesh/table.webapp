import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'

export const baseURL = process.env.VUE_APP_API_ROOT

export function getToken() {
  return Cookies.get(TokenKey)
}

export function getTokenUrl(url) {
  return baseURL + url + '?Authorization=Bearer ' + getToken()
}

export function setToken(token) {
  if (getTLD()) {
    return Cookies.set(TokenKey, token, { domain: getTLD() })
  }
  return Cookies.set(TokenKey, token)
}

export function removeToken() {
  if (getTLD()) {
    return Cookies.remove(TokenKey, { domain: getTLD() })
  }
  return Cookies.remove(TokenKey)
}

/**
 *  获取顶级域名
 * @returns {string}
 */
function getTLD() {
  const hostname = window.location.hostname
  const hostnameArray = hostname.split('.')
  // 如果是ip地址 或者是localhost
  if (hostnameArray.length === 1) return null
  // 如果是三级域名 xx.xxx.xxx.com 或者是xxx.xx.com.cn 放弃
  if (hostnameArray.length > 3) return null
  let i = 0
  for (i = hostnameArray.length - 1; i > -1; i--) {
    if (hostnameArray[i].length > 2 && i !== hostnameArray.length - 1) {
      break
    }
  }
  let tldArray = []
  for (let j = i; j < hostnameArray.length; j++) {
    tldArray.push(hostnameArray[j])
  }
  return tldArray.join('.')
}
