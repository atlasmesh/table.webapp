const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')

test('关键生产依赖被锁定到已审计版本', () => {
  const manifest = require(path.join(root, 'package.json'))
  const lock = require(path.join(root, 'package-lock.json'))
  const expected = {
    axios: '1.20.0',
    'js-cookie': '3.0.8',
    nanoid: '6.0.1'
  }

  for (const [name, version] of Object.entries(expected)) {
    assert.equal(manifest.dependencies[name], version)
    assert.equal(lock.packages[`node_modules/${name}`].version, version)
  }

  assert.equal(manifest.overrides['@xmldom/xmldom'], '0.8.15')
  assert.equal(lock.packages['node_modules/@xmldom/xmldom'].version, '0.8.15')
})

test('Axios 1.x 保持请求拦截器和自定义适配器契约', async () => {
  const { default: axios } = await import('axios')
  const client = axios.create({ baseURL: '/tduck-api', timeout: 30000 })

  client.interceptors.request.use((config) => {
    config.headers.Authorization = 'Bearer contract-token'
    config.headers['X-Tenant-Code'] = 'contract-enterprise'
    return config
  })

  const response = await client.get('/contract', {
    adapter: async (config) => ({
      data: { code: 200 },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      request: {}
    })
  })

  assert.equal(response.config.baseURL, '/tduck-api')
  assert.equal(response.config.headers.get('Authorization'), 'Bearer contract-token')
  assert.equal(response.config.headers.get('X-Tenant-Code'), 'contract-enterprise')
})

test('js-cookie 3.x 保留项目使用的 API，源码没有旧 getJSON 调用', async () => {
  const { default: Cookies } = await import('js-cookie')
  assert.equal(typeof Cookies.get, 'function')
  assert.equal(typeof Cookies.set, 'function')
  assert.equal(typeof Cookies.remove, 'function')

  const sourceRoots = ['src']
  const pending = sourceRoots.map((name) => path.join(root, name))
  while (pending.length) {
    const current = pending.pop()
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const target = path.join(current, entry.name)
      if (entry.isDirectory()) pending.push(target)
      else if (/\.(js|vue)$/.test(entry.name)) {
        assert.doesNotMatch(fs.readFileSync(target, 'utf8'), /Cookies\.getJSON\s*\(/)
      }
    }
  }
})

test('Nano ID 6.x 保持自定义字符集和长度契约', async () => {
  const { customAlphabet } = await import('nanoid')
  const makeId = customAlphabet('abcdef0123456789', 24)
  const id = makeId()
  assert.match(id, /^[abcdef0-9]{24}$/)
})

test('x2js 使用修复后的 xmldom 仍能解析 BPMN XML', () => {
  const X2JS = require('x2js')
  const converter = new X2JS()
  const result = converter.xml2js(
    '<?xml version="1.0"?><definitions id="contract"><process id="p1" /></definitions>'
  )

  assert.equal(result.definitions._id, 'contract')
  assert.equal(result.definitions.process._id, 'p1')
})
