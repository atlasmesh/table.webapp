import request from '@/api/index'
import SHA256 from 'crypto-js/sha256'
import { Message } from 'element-ui'
import { getToken } from '@/utils/auth'
import store from '@/store'
import { createSubmissionCoordinator } from '@/utils/submission-session'
import { submissionActivity } from '@/utils/submission-activity'
const coordinator = createSubmissionCoordinator({
  storage: {
    getItem: (key) => window.sessionStorage.getItem(key),
    setItem: (key, value) => window.sessionStorage.setItem(key, value),
    removeItem: (key) => window.sessionStorage.removeItem(key)
  },
  hash: (text) => SHA256(text).toString(),
  newId: () => {
    const bytes = new Uint8Array(16)
    window.crypto.getRandomValues(bytes)
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
})
function scope(form, publicEndpoint, managed = false) {
  const tenant = localStorage.getItem('TENANT_CODE') || process.env.VUE_APP_TENANT_CODE || ''
  const actor = getToken() ? store.state.user.userId || SHA256(getToken()).toString() : 'anonymous'
  return 'submission:v1:' + SHA256([tenant, actor, form, publicEndpoint, managed].join('|')).toString()
}
export async function submitResult(data, publicEndpoint) {
  submissionActivity.active++
  try {
    return await coordinator.execute(
      scope(data.formKey, publicEndpoint, Boolean(data.managed)),
      data,
      (body) =>
        request({
          url: publicEndpoint ? '/user/form/data/public/create' : '/user/form/data/create',
          method: 'post',
          data: body,
          silent: true
        }),
      publicEndpoint
    )
  } catch (error) {
    Message.error(
      (error.response && error.response.data && error.response.data.msg) || error.message || '提交失败，请稍后重试'
    )
    throw error
  } finally {
    submissionActivity.active--
  }
}
export function resetCompletedSubmission(formKey, publicEndpoint = true) {
  coordinator.reset(scope(formKey, publicEndpoint))
}
export function recoverSubmission(formKey, publicEndpoint = true) {
  return coordinator.recover(scope(formKey, publicEndpoint), (attemptId) =>
    request({
      url: '/user/form/data/public/receipt',
      method: 'post',
      data: { formKey, attemptId },
      silent: true
    })
  )
}
