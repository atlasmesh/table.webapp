import request from '../index'

/**
 * 查询配置的webhook
 */
// 查询db数据库列表
export function getWebHook(sourceType, sourceId) {
  return request({
    url: '/webhook/config/',
    method: 'get',
    params: { sourceType, sourceId }
  })
}

/**
 * 保存webhook
 */
export function saveWebHook(data) {
  return request({
    url: '/webhook/config/save',
    method: 'post',
    data: data
  })
}

/**
 * 发送测试webHook
 */
export function sendTestWebHook(data) {
  return request({
    url: '/webhook/config/sendTest',
    method: 'post',
    data: data
  })
}

export function getWebHookEvents(sourceType, sourceId) {
  return request({
    url: '/webhook/config/events',
    method: 'get',
    params: { sourceType, sourceId, current: 1, size: 20 }
  })
}

export function replayWebHookEvent(eventId) {
  return request({
    url: `/webhook/config/event/${eventId}/replay`,
    method: 'post'
  })
}

export function rotateWebHookSigningKey(sourceType, sourceId, graceHours = 24) {
  return request({
    url: '/webhook/config/signing/rotate',
    method: 'post',
    params: { sourceType, sourceId, graceHours }
  })
}

export function revokePreviousWebHookSigningKey(sourceType, sourceId) {
  return request({
    url: '/webhook/config/signing/previous',
    method: 'delete',
    params: { sourceType, sourceId }
  })
}
