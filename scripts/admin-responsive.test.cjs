const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')

function read(relativePath) {
  return fs.readFileSync(path.join(projectRoot, relativePath), 'utf8')
}

test('viewport state is centralized and updated through a throttled layout resize handler', () => {
  const store = read('src/store/index.js')
  const viewport = read('src/store/modules/viewport.js')
  const layout = read('src/layout/index.vue')

  assert.match(store, /import viewport from '\.\/modules\/viewport'/)
  assert.match(store, /\bviewport\b/)
  assert.match(viewport, /isMobile:\s*\(state\)\s*=>\s*state\.width\s*<\s*768/)
  assert.match(viewport, /isCompact:\s*\(state\)\s*=>\s*state\.width\s*<\s*1000/)
  assert.match(layout, /requestAnimationFrame/)
  assert.match(layout, /commit\('viewport\/setViewport'/)
  assert.doesNotMatch(layout, /document\.body\.clientWidth/)
})

test('the administration responsive layer covers shared page primitives', () => {
  const mediaIndex = read('src/assets/theme/media/media.scss')
  const responsive = read('src/assets/theme/media/admin.scss')

  assert.match(mediaIndex, /@import 'admin'/)
  assert.match(responsive, /@media screen and \(max-width: 767px\)/)
  for (const selector of [
    '.layout-main .app-container',
    '.el-form--inline',
    '.el-table__body-wrapper',
    '.pagination-container',
    '.el-dialog:not(.is-fullscreen)',
    '.el-message-box',
    '.el-transfer'
  ]) {
    assert.ok(responsive.includes(selector), selector)
  }
})

test('project management uses fluid filters and a responsive card grid', () => {
  const projectPage = read('src/views/project/my/index.vue')
  const projectCards = read('src/views/project/my/card.vue')

  assert.match(projectPage, /class="project-filter-form mobile-stacked-form"/)
  assert.match(projectPage, /width:\s*min\(1280px, 100%\)/)
  assert.doesNotMatch(projectPage, /width:\s*1280px/)
  assert.doesNotMatch(projectPage, /style="width:\s*(?:40|78)%"/)
  assert.match(projectCards, /class="project-card-grid"/)
  assert.match(projectCards, /repeat\(auto-fill, minmax\(270px, 1fr\)\)/)
  assert.doesNotMatch(projectCards, /:span="4\.5"/)
  assert.doesNotMatch(projectCards, /width:\s*280px/)
  assert.doesNotMatch(projectCards, /split-line/)
  assert.doesNotMatch(projectCards, /&:hover\s+\.btns\s*\{[\s\S]*?display:\s*block/)
})

test('shared pagination reacts to viewport changes instead of reading width once', () => {
  const pagination = read('src/components/Pagination/index.vue')

  assert.match(pagination, /effectiveLayout/)
  assert.match(pagination, /effectivePagerCount/)
  assert.match(pagination, /viewport\/isMobile/)
  assert.doesNotMatch(pagination, /document\.body\.clientWidth/)
})
