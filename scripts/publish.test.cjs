const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')

function read(relativePath) {
  return fs.readFileSync(path.join(projectRoot, relativePath), 'utf8')
}

test('published-form QR code keeps the square size supplied by StaticQrCode', () => {
  const source = read('src/views/form/publish/UrlOperate.vue')
  const qrCode = read('src/components/StaticQrCode/index.vue')

  assert.match(source, /<static-qr-code[^>]+:size="194"/)
  assert.doesNotMatch(source, /\.qrcode-wrap\s*\{[\s\S]*?img\s*\{[\s\S]*?width\s*:/)
  assert.match(qrCode, /height:\s*'auto'/)
  assert.match(qrCode, /aspectRatio:\s*'1 \/ 1'/)
  assert.match(qrCode, /objectFit:\s*'contain'/)
})
