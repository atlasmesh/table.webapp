const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const Vue = require('vue')
const VueRouter = require('vue-router')
Vue.use(VueRouter)

const helperSource = fs.readFileSync(path.join(__dirname, '../src/router/route-utils.js'), 'utf8')
const helpers = { module: { exports: {} } }
vm.runInNewContext(helperSource.replace(/^export /gm, '') +
  '\nmodule.exports = { resolveViewPath, ensureUniqueRouteNames }', helpers)
const { resolveViewPath, ensureUniqueRouteNames } = helpers.module.exports

test('directory menus resolve to existing index.vue files, including explicit file forms', () => {
  for (const view of ['message/template', 'message/log', 'message/my']) {
    const file = `./${view}/index.vue`
    assert.ok(fs.existsSync(path.join(__dirname, '../src/views', file)))
    const available = new Set([file])
    for (const target of [view, `/${view}/`, `${view}/index`, `${view}/index.vue`]) {
      assert.equal(resolveViewPath(target, available), file)
    }
  }
})

test('explicit file wins over directory; missing components do not resolve', () => {
  const available = new Set(['./example.vue', './example/index.vue'])
  assert.equal(resolveViewPath('example', available), './example.vue')
  assert.equal(resolveViewPath('missing', available), undefined)
  assert.equal(resolveViewPath('../example', available), undefined)
})

function menuFixture() {
  return [
    { path: '/project', name: 'Project', meta: {}, children: [
      { path: 'todo', name: 'Todo', component: 'project/todo/index', meta: { permission: 'form:todo:page' } }
    ] },
    { path: '/workflow', name: 'Workflow', meta: {}, children: [
      { path: 'todo', name: 'Todo', component: 'workflow/task/todo/index', meta: {} }
    ] }
  ]
}

test('duplicate names are qualified without changing URLs or permissions', () => {
  const routes = menuFixture()
  ensureUniqueRouteNames(routes)
  assert.equal(routes[0].children[0].name, 'Todo:/project/todo')
  assert.equal(routes[1].children[0].name, 'Todo:/workflow/todo')
  assert.equal(routes[0].name, 'Project')
  assert.equal(routes[0].children[0].path, 'todo')
  assert.equal(routes[0].children[0].meta.permission, 'form:todo:page')
  const once = JSON.stringify(routes)
  ensureUniqueRouteNames(routes)
  assert.equal(JSON.stringify(routes), once)
  const reversed = menuFixture().reverse()
  ensureUniqueRouteNames(reversed)
  assert.equal(reversed[0].children[0].name, 'Todo:/workflow/todo')
})

test('static names and generated-name collisions remain unique', () => {
  const routes = [
    { path: '/one', name: 'Dashboard' },
    { path: '/two', name: 'Dashboard:/one' }
  ]
  ensureUniqueRouteNames(routes, [[{ path: '/index', name: 'Dashboard' }]])
  assert.equal(routes[0].name, 'Dashboard:/one:2')
  assert.equal(routes[1].name, 'Dashboard:/one')
})

for (const mode of ['development', 'production']) {
  test(`${mode}: route initialization uses addRoute and supports repeated loading`, async () => {
    const staticRoutes = [{ path: '/', component: {}, children: [
      { path: '/index', name: 'Dashboard', component: {}, meta: {} }
    ] }, { path: '/404', component: {} }]
    const router = new VueRouter({ mode: 'abstract', routes: staticRoutes })
    router.addRoutes = () => assert.fail('deprecated addRoutes must not be called')
    const fixture = menuFixture()
    fixture.push({ path: '/messages', name: 'Messages', component: 'message/my', meta: {} })
    const loaded = []
    const keys = ['./project/todo/index.vue', './workflow/task/todo/index.vue', './message/my/index.vue']
    const dispatches = []
    const context = {
      ...helpers.module.exports,
      module: { exports: {} }, router, staticRoutes,
      resetRouter() { router.matcher = new VueRouter({ mode: 'abstract', routes: staticRoutes }).matcher },
      getRouters: async () => ({ data: fixture }),
      store: { dispatch: (...args) => { dispatches.push(args) } },
      Layout: {}, ParentView: {},
      PrevLoading: { start() {} },
      process: { env: { NODE_ENV: mode } },
      require: { context(directory, recursive, pattern, loadingMode) {
        assert.equal(loadingMode, mode === 'production' ? 'lazy' : undefined)
        const load = (file) => {
          loaded.push(file)
          return mode === 'production' ? Promise.resolve({ name: file }) : { name: file }
        }
        load.keys = () => keys
        return load
      } },
      console: { error: (...args) => assert.fail(args.join(' ')) }
    }
    const source = fs.readFileSync(path.join(__dirname, '../src/router/permission.js'), 'utf8')
      .replace(/^import .+$/gm, '').replace(/^export /gm, '')
    vm.runInNewContext(source + '\nmodule.exports = { getRouterList, loadView }', context)
    for (let i = 0; i < 2; i++) {
      let nextCalls = 0
      await context.module.exports.getRouterList(router, { path: '/workflow/todo' }, (to) => {
        nextCalls++
        assert.equal(to.replace, true)
      })
      assert.equal(nextCalls, 1)
      assert.equal(router.match('/workflow/todo').name, 'Todo:/workflow/todo')
      assert.equal(router.match({ name: 'Todo:/project/todo' }).path, '/project/todo')
      assert.equal(router.match('/index').name, 'Dashboard')
      assert.equal(router.match('/no-such-page').path, '/404')
      const names = router.getRoutes().map((route) => route.name).filter(Boolean)
      assert.equal(new Set(names).size, names.length)
      const component = router.match('/messages').matched.slice(-1)[0].components.default
      assert.equal((await component()).name, './message/my/index.vue')
    }
    assert.equal(loaded.length, 2)
    assert.ok(dispatches.some(([action]) => action === 'routesList/setRoutesList'))
  })
}
