const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const test = require('node:test')
const root = path.join(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
function moduleOf(file, names, extras = {}) {
  const context = { module: { exports: {} }, ...extras }
  vm.runInNewContext(read(file).replace(/^import .*$/gm, '').replace(/^export default function /gm, 'function ').replace(/^export default .*$/gm, '').replace(/^export /gm, '') + '\nmodule.exports={' + names + '}', context)
  return context.module.exports
}
function scripts() {
  const elements = new Map(), timers = new Map()
  let appended = 0, timerId = 0
  const document = {
    getElementById: id => elements.get(id),
    createElement: () => ({ dataset: {}, events: {},
      addEventListener(type, callback) { this.events[type] = callback },
      removeEventListener(type) { delete this.events[type] },
      remove() { elements.delete(this.id) }
    }),
    body: { appendChild(script) { appended++; elements.set(script.id, script) } }
  }
  const api = moduleOf('src/formgen/src/utils/loadScript.js', 'loadScript, loadScriptAsync, loadScriptQueue', {
    document, setTimeout: fn => { timers.set(++timerId, fn); return timerId }, clearTimeout: id => timers.delete(id)
  })
  return { ...api, elements, timers, appended: () => appended }
}
test('script loads share concurrent requests and repeat success without duplicate tags', async () => {
  const api = scripts(), called = []
  const a = api.loadScript('/editor.js', err => called.push(err)), b = api.loadScript('/editor.js', err => called.push(err))
  assert.equal(api.appended(), 1)
  api.elements.get('/editor.js').events.load()
  await Promise.all([a,b])
  await api.loadScript('/editor.js', err => called.push(err))
  assert.deepEqual(called, [null,null,null]); assert.equal(api.appended(),1); assert.equal(api.timers.size,0)
})
test('all failed script subscribers finish and retry creates a clean tag', async () => {
  const api = scripts(), failures = []
  const a = api.loadScript('/x.js', err => failures.push(err)), b = api.loadScript('/x.js', err => failures.push(err))
  api.elements.get('/x.js').events.error()
  await Promise.all([a,b]); assert.equal(failures.length,2); assert.ok(failures.every(Boolean))
  assert.equal(api.elements.size,0)
  const retry = api.loadScript('/x.js', err => assert.equal(err,null))
  api.elements.get('/x.js').events.load(); await retry
  assert.equal(api.appended(),2)
})
test('script timeout rejects and clears failed element', async () => {
  const api = scripts()
  const done = api.loadScript('/slow.js', err => assert.match(err.message,/超时/))
  api.timers.values().next().value(); await done; assert.equal(api.elements.size,0)
})
test('empty script queue completes and failed queue stops without consuming input', async () => {
  const api = scripts(), input = ['/a.js','/b.js']
  await api.loadScriptQueue([], err => assert.equal(err,null))
  const done = api.loadScriptQueue(input, err => assert.ok(err))
  await Promise.resolve(); api.elements.get('/a.js').events.error(); await done
  assert.deepEqual(input,['/a.js','/b.js']); assert.equal(api.appended(),1)
})
const supportFile = 'src/formgen/src/utils/editor-support.js'
test('editor normalizes null, applies external updates, avoids feedback, removes watchers', () => {
  const { bindEditor } = moduleOf(supportFile,'bindEditor,editorText')
  let watcher, stopped = false, value, calls = 0
  const events = new Map(), emits = []
  const editor = {setContent(v){ value=v; calls++ }, getContent:()=>value, on:(e,fn)=>events.set(e,fn), off:e=>events.delete(e), save(){} }
  const component = { value:null, $watch:(name,fn)=>{watcher=fn; return ()=>{stopped=true}}, $emit:(...args)=>emits.push(args) }
  const clean = bindEditor(component,editor,true)
  assert.equal(value,''); watcher('<p>Async</p>'); assert.equal(value,'<p>Async</p>')
  watcher('<p>Async</p>'); assert.equal(calls,2)
  watcher(null); assert.equal(value,''); watcher(123); assert.equal(value,'123')
  events.get('change keyup undo redo')(); assert.deepEqual(emits[0],['input','123'])
  clean(); assert.ok(stopped); assert.equal(events.size,0)
})
function uploader() {
  let xhr
  const succeeded = [], failed = []
  class XHR { constructor(){xhr=this; this.headers={}} open(){} setRequestHeader(k,v){this.headers[k]=v} send(){} }
  const { uploadEditorFile, uploadHeaders } = moduleOf(supportFile,'uploadEditorFile,uploadHeaders',{
    XMLHttpRequest:XHR, FormData:class {append(){}}, localStorage:{getItem:()=> 'tenant-a'}, process:{env:{}}
  })
  uploadEditorFile({name:'test.png'}, {url:'/upload',headers:uploadHeaders('Bearer token')}, v=>succeeded.push(v),e=>failed.push(e))
  return {xhr,succeeded,failed}
}
test('upload keeps auth and tenant headers, handles success exactly once', () => {
  const {xhr,succeeded,failed}=uploader()
  assert.equal(xhr.headers.Authorization,'Bearer token'); assert.equal(xhr.headers['X-Tenant-Code'],'tenant-a')
  assert.equal(xhr.timeout,30000)
  xhr.status=200; xhr.responseText=JSON.stringify({code:200,data:'https://files.example/test.png'}); xhr.onload(); xhr.onload(); xhr.onerror()
  assert.equal(succeeded.length,1); assert.equal(failed.length,0)
})
test('upload rejects malformed JSON, business errors, null and blank URL without exposing response', () => {
  for(const body of ['<html>secret diagnostic</html>', '', 'null','{"code":500,"data":"secret"}','{"code":200,"data":""}']) {
    const {xhr,succeeded,failed}=uploader(); xhr.status=200; xhr.responseText=body
    assert.doesNotThrow(()=>xhr.onload()); assert.equal(succeeded.length,0); assert.equal(failed.length,1)
    assert.ok(!failed[0].includes('secret'))
  }
})
test('upload HTTP failure, network error, timeout and abort each complete once', () => {
  for(const event of ['onload','onerror','ontimeout','onabort']) {
    const {xhr,succeeded,failed}=uploader(); xhr.status=502; xhr[event](); xhr.onerror()
    assert.equal(succeeded.length,0); assert.equal(failed.length,1)
  }
})
test('TinyMCE failed loading closes overlay and safely reports unavailable editor', async () => {
  let closed=0, shown=0, received='unset'
  const {loadTinymce} = moduleOf('src/formgen/src/utils/loadTinymce.js','loadTinymce',{
    window:{origin:'http://localhost'}, ELEMENT:{Loading:{service:()=>({close(){closed++}})},Message:{error(){shown++}}},
    loadScript:(url, cb)=>cb(new Error('network'))
  })
  await loadTinymce(value=>{received=value})
  assert.equal(closed,1); assert.equal(shown,1); assert.equal(received,null)
})
function component(file, extras={}) {
  const script=read(file).match(/<script>([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm,'').replace('export default','module.exports =')
  const context={module:{exports:{}},plugins:[],toolbar:[],inlineToolbar:[],FieldSelectDialog:{},...extras}
  vm.runInNewContext(script,context); return context.module.exports
}
for(const file of ['src/components/tinymce/index.vue','src/formgen/src/components/tinymce/index.vue']) {
  test(file + ' skips initialization after destroy or failed loading', () => {
    let callback, init=0
    const options=component(file, {loadTinymce:cb=>{callback=cb},process:{env:{}},getToken:()=>'',
      ACCESS_TOKEN:'token',ACCESS_TOKEN_NAME:'name',localStorage:{getItem:()=>null},
      window:{addEventListener(){},removeEventListener(){}},_:{throttle:fn=>Object.assign(fn,{cancel(){}})}
    })
    const page={...options.data.call({id:'editor'}),...options.methods,$attrs:{},inline:true}
    options.mounted.call(page); assert.doesNotThrow(()=>callback(null))
    page._editorDisposed=true; callback({init(){init++}}); assert.equal(init,0)
  })
  test(file + ' catches synchronous TinyMCE initialization failure', async () => {
    let callback, errors=0
    const options=component(file, {loadTinymce:cb=>{callback=cb},process:{env:{}},getToken:()=>'',
      ACCESS_TOKEN:'token',ACCESS_TOKEN_NAME:'name',localStorage:{getItem:()=>null},
      window:{addEventListener(){},removeEventListener(){}},_:{throttle:fn=>Object.assign(fn,{cancel(){}})}
    })
    const page={...options.data.call({id:'editor'}),...options.methods,$attrs:{},inline:true,$message:{error(){errors++}}}
    options.mounted.call(page)
    callback({init(){throw new Error('unavailable plugin')}})
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(errors,1)
  })
}
test('inline editor teardown uses actual inline id and removes throttled scroll listener', () => {
  let removed, lookup, cancelled=0, destroyed=0
  const options=component('src/formgen/src/components/tinymce/index.vue', {
    window:{removeEventListener:(event,fn)=>{removed=fn},tinymce:{get:id=>{lookup=id;return{destroy(){destroyed++}}}}}
  })
  const handler=Object.assign(()=>{}, {cancel(){cancelled++}})
  const page={tinymceId:'editor',inline:true,_onEditorScroll:handler,...options.methods}
  options.beforeDestroy.call(page)
  assert.equal(removed,handler); assert.equal(lookup,'editorinline'); assert.equal(cancelled,1);assert.equal(destroyed,1)
})
test('form API network failure remains rejected for caller catch', async () => {
  let rejectHandler
  const api={interceptors:{request:{use(){}},response:{use(ok,fail){rejectHandler=fail}}}}
  moduleOf('src/formgen/src/api/request.js','request', {axios:{create:()=>api},console:{log(){}},Message(){},MessageBox:{}})
  const error=new Error('HTTP 502')
  await assert.rejects(rejectHandler(error),e=>e===error)
})
test('new department initializes displayed sort value to actual numeric zero', () => {
  const options=component('src/views/system/dept/index.vue',{Treeselect:{}})
  const page={resetForm(){}}
  options.methods.reset.call(page)
  assert.equal(page.form.orderNum,0)
})
