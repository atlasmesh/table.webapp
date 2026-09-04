import request from '@/api/index'
import SHA256 from 'crypto-js/sha256'
import { stableJson } from '@/utils/submission-session'
import { createPaymentSession } from '@/utils/payment-session'
const session = createPaymentSession({
  storage: {
    getItem: (key) => window.sessionStorage.getItem(key),
    setItem: (key, value) => window.sessionStorage.setItem(key, value),
    removeItem: (key) => window.sessionStorage.removeItem(key)
  },
  newId: () => {
    const bytes = new Uint8Array(16)
    window.crypto.getRandomValues(bytes)
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
})
function scope(form) {
  return (
    'payment:v1:' +
    SHA256((localStorage.getItem('TENANT_CODE') || process.env.VUE_APP_TENANT_CODE || '') + '|' + form).toString()
  )
}
export function currentPayment(form) {
  return session.read(scope(form))
}
export function resetCompletedPayment(form) {
  session.reset(scope(form))
}
export async function paymentStatus(form) {
  const order = currentPayment(form)
  if (!order) return null
  const res = await request({
    url: '/form/ext/paymentStatus',
    method: 'post',
    data: { randKey: order.orderNo },
    silent: true
  })
  if (!res.data || res.data.orderNo !== order.orderNo) throw new Error('支付状态响应无效')
  session.update(scope(form), order.orderNo, res.data.state)
  return res.data
}
export async function createPayment(input) {
  const body = JSON.parse(JSON.stringify(input))
  const hash = SHA256(
    stableJson({
      form: body.formKey,
      answers: body.extData.originalData,
      goods: body.goodsList,
      openId: body.openId || '',
      mobile: Boolean(body.isMobile),
      mini: Boolean(body.isMiniAppWebview)
    })
  ).toString()
  const order = session.begin(scope(body.formKey), hash)
  body.randKey = order.orderNo
  let res
  try {
    res = await request({ url: '/form/ext/createGoodsPay', method: 'post', data: body, silent: true })
  } catch (error) {
    // This endpoint uses 422 only for validation BEFORE persisting/dispatching an order.
    // Provider failures after persistence always return 503 and retain the capability.
    if (error.response && error.response.status === 422)
      session.rejectBeforeCheckout(scope(body.formKey), order.orderNo)
    throw error
  }
  if (!res.data || res.data.orderNo !== order.orderNo) throw new Error('支付下单响应无效，请查询原订单')
  session.update(scope(body.formKey), order.orderNo, res.data.state)
  return res.data
}
