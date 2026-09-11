const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const root = path.resolve(__dirname, '..')
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

function loadPasswordPolicy() {
  const source = read('src/utils/password-policy.js').replace(/export function/g, 'function')
  const context = {}
  vm.runInNewContext(`${source}\nthis.policyApi = { getPasswordPolicy, getPasswordPolicyError }`, context)
  return context.policyApi
}

test('password policies match the server strength levels', () => {
  const { getPasswordPolicyError } = loadPasswordPolicy()

  assert.equal(getPasswordPolicyError('12345', '1'), '')
  assert.notEqual(getPasswordPolicyError('1234', '1'), '')
  assert.equal(getPasswordPolicyError('letters123', '2'), '')
  assert.notEqual(getPasswordPolicyError('12345678', '2'), '')
  assert.equal(getPasswordPolicyError('Valid@123', '3'), '')
  assert.notEqual(getPasswordPolicyError('Valid123', '3'), '')
  assert.notEqual(getPasswordPolicyError('Valid@123'.repeat(6), '3'), '')
})

test('all password entry screens use the shared policy', () => {
  for (const file of [
    'src/views/system/user/index.vue',
    'src/views/system/user/profile/resetPwd.vue',
    'src/views/register.vue'
  ]) {
    const source = read(file)
    assert.match(source, /getPasswordPolicyError/)
    assert.match(source, /passwordPolicy\.message/)
    assert.match(source, /passwordLevel/)
  }
})

test('user creation prevents duplicate submits and handles rejected requests', () => {
  const source = read('src/views/system/user/index.vue')

  assert.match(source, /if \(!valid \|\| this\.submitting\) return/)
  assert.match(source, /\.catch\(\(\) => \{\}\)/)
  assert.match(source, /\.finally\(\(\) => \{\s*this\.submitting = false/)
})

test('http errors prefer the server validation message', () => {
  const source = read('src/api/index.js')

  assert.match(source, /const responseMessage = error\.response && error\.response\.data && error\.response\.data\.msg/)
  assert.match(source, /if \(responseMessage\) \{\s*message = responseMessage/)
})
