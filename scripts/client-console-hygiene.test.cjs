const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const appSource = fs.readFileSync(path.resolve(__dirname, '../src/App.vue'), 'utf8')

test('根组件不向浏览器控制台暴露版本调试信息', () => {
  assert.doesNotMatch(appSource, /当前系统版本/)
  assert.doesNotMatch(appSource, /console\.(?:log|info|debug)\s*\(\s*['"]0\.0\.1['"]\s*\)/)
  assert.doesNotMatch(appSource, /import\s+constants\s+from\s+['"]@\/utils\/constants\.js['"]/)
})
