import request from '@/api/index'
// The authenticated server session determines the identity; never send an owner or tenant selector.
export function initializeMembership() {
  return request({ url: '/membership/session', method: 'post', silent: true })
}
