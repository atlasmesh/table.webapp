import request from '@/api/index'

export function listSecurityEvents(query) {
  return request({
    url: '/monitor/security-event/page',
    method: 'get',
    params: query
  })
}

export function getSecurityEventSummary(hours = 24) {
  return request({
    url: '/monitor/security-event/summary',
    method: 'get',
    params: { hours }
  })
}
