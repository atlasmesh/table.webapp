import request from '@/api/index'

export function saveConfig(data) {
  return request({
    url: '/uniapp/config/save',
    method: 'post',
    data: data
  })
}

export function getByKey(data) {
  return request({
    url: '/uniapp/config/getByKey',
    method: 'get',
    params: data
  })
}
