const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')

test('remember username removes old password cookie and never decrypts it', () => {
  const source = read('src/views/login/index.vue')
  const body = source.match(/getCookie\(\)\s+\{([\s\S]*?)\n\s{4}\},/)[1]
  const cookies = { username: 'member', password: 'legacy-secret', rememberMe: 'true' }
  const Cookies = { get: key => cookies[key], remove: key => delete cookies[key] }
  const storage = { TENANT_CODE: 'test' }
  const localStorage = { getItem: key => storage[key] }
  const page = { loginForm: { username: '', password: 'old-memory-value' } }
  new Function('Cookies', 'localStorage', body).call(page, Cookies, localStorage)
  assert.equal(page.loginForm.tenantCode, 'test')
  assert.equal(page.loginForm.username, 'member')
  assert.equal(page.loginForm.password, '')
  assert.equal(cookies.password, undefined)
  assert.doesNotMatch(source, /Cookies\.set\(['"]password/)
  assert.doesNotMatch(read('src/utils/jsencrypt.js'), /privateKey|setPrivateKey|function decrypt/)
})

test('HTTP 401 clears local authentication without recursively calling logout API', async () => {
  let rejectionHandler
  let token = 'old-token'
  const dispatched = [], navigations = []
  const request = { interceptors: { request: { use() {} }, response: { use(_ok, error) { rejectionHandler = error } } } }
  const context = {
    axios: { defaults: { headers: {} }, create: () => request },
    process: { env: {} }, getToken: () => token, removeToken: () => { token = '' },
    store: { dispatch: action => { dispatched.push(action); return Promise.resolve() } },
    router: { currentRoute: { path: '/index', fullPath: '/index?a=1' } },
    location: { assign: value => navigations.push(value) },
    Message() {}, Notification: {}, Verification() {}, console
  }
  const source = read('src/api/index.js').replace(/^import .*$/gm, '').replace('export default request', '')
  vm.runInNewContext(source, context)
  await assert.rejects(rejectionHandler({ response: { status: 401 }, message: 'Unauthorized' }))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(token, '')
  assert.deepEqual(dispatched, ['FedLogOut'])
  assert.deepEqual(navigations, ['/login?redirect=%2Findex%3Fa%3D1'])
})

test('local logout clears role and permission snapshots', () => {
  const source = read('src/store/modules/user.js').split('FedLogOut({ commit })')[1]
  assert.match(source, /commit\('SET_ROLES', \[\]\)/)
  assert.match(source, /commit\('SET_PERMISSIONS', \[\]\)/)
})

test('public form tools bind costly requests to the current form', () => {
  const phone = read('src/formgen/src/components/FormItem/PhoneVerification/mixin.js')
  const ocr = read('src/formgen/src/components/FormItem/TOcr/index.vue')
  const routes = read('src/router/modules/project.js')
  assert.match(phone, /phone\/code\/check\?formKey=/)
  assert.match(phone, /postRequest\(['"]\/form\/common\/phone\/code['"],\s*\{\s*phoneNumber:\s*this\.phoneValidateForm\.phoneNumber,\s*formKey/)
  assert.match(ocr, /\/form\/common\/ocr\?formKey=/)
  assert.match(routes, /path:\s*['"]\/project\/public\/data['"][\s\S]*?requireLogin:\s*true/)
})
