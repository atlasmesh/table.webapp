const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')

test('static responses prohibit edge HTML transformation', () => {
  const headers = read('public/_headers')
  assert.match(headers, /^\/\*\s*$/m)
  assert.match(headers, /^\s+Cache-Control:\s*public, max-age=0, must-revalidate, no-transform\s*$/mi)
  assert.match(headers, /^\s+X-Table-Edge-Policy:\s*cf-rum-disabled-v1\s*$/mi)
})

test('the application owns one analytics integration and does not embed Cloudflare RUM', () => {
  const html = read('public/index.html')
  assert.match(html, /<meta name="table-edge-policy" content="cf-rum-disabled-v1">/)
  assert.match(html, /var u = ['"]https:\/\/tongji\.atlasmesh\.io\/['"]/) 
  assert.match(html, /g\.src = u \+ ['"]matomo\.js['"]/)
  assert.doesNotMatch(html, /cloudflareinsights|data-cf-beacon|beacon\.min\.js/i)
})
