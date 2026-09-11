const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

test('login explicitly selects and persists a tenant before authentication', () => {
  const login = read('src/views/login/index.vue')

  assert.match(login, /v-model\.trim="loginForm\.tenantCode"/)
  assert.match(login, /localStorage\.setItem\('TENANT_CODE', tenantCode\)/)
  assert.match(login, /localStorage\.removeItem\('TENANT_CODE'\)/)
  assert.match(login, /\^\$\|\^\[a-z0-9\]/)
})

test('a rejected login displays the server authentication message', () => {
  const request = read('src/api/index.js')

  assert.match(request, /isLoginRequest/)
  assert.match(request, /error\.response\.data && error\.response\.data\.msg/)
  assert.match(request, /账号、密码或企业代码不正确/)
})
