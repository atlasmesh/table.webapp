const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs'), vm = require('node:vm')
const source=fs.readFileSync('src/utils/membership-view.js','utf8').replaceAll('export const','const').replaceAll('export function','function')
const context={};vm.createContext(context);vm.runInContext(source+'\nthis.api={capabilityRows,membershipState,membershipTime}',context)
test('empty membership is not rendered as paid or unlimited',()=>{
  assert.equal(context.api.capabilityRows(null).length,0)
  assert.equal(context.api.capabilityRows({}).length,0)
  const rows=context.api.capabilityRows({'form.limit':0,'feature.export':false})
  assert.equal(rows.find(row=>row.key==='form.limit').value,'0')
  assert.equal(rows.find(row=>row.key==='feature.export').value,'未开通')
})
test('permission-like fields never appear as paid capabilities',()=>{
  assert.equal(context.api.capabilityRows({'role.admin':true,'system:menu:edit':true}).length,0)
})
test('unknown states and invalid dates never display active membership',()=>{
  assert.equal(context.api.membershipState('unexpected'),'待核对')
  for(const value of [null,undefined,'','bad'])assert.equal(context.api.membershipTime(value),'—')
  assert.equal(context.api.membershipState('REVOKED'),'已撤销')
})
function component(send){
  const vue=fs.readFileSync('src/views/membership/index.vue','utf8').split('<script>')[1].split('</script>')[0]
    .replace(/^import .*$/gm,'').replace('export default','this.component =')
  const sandbox={initializeMembership:send,...context.api};vm.createContext(sandbox);vm.runInContext(vue,sandbox)
  const instance=sandbox.component.data();Object.assign(instance,sandbox.component.methods)
  return {instance,definition:sandbox.component}
}
test('concurrent refreshes dispatch once and safe failure can retry',async()=>{
  let reject,calls=0
  const {instance}=component(()=>{calls++;return new Promise((_,r)=>{reject=r})})
  const first=instance.load();await instance.load();assert.equal(calls,1)
  reject(new Error('fixture failure'));await first
  assert.equal(instance.loading,false);assert.equal(instance.overview,null);assert.equal(instance.error,'fixture failure')
})
test('destroyed page ignores a late membership response',async()=>{
  let resolve
  const {instance,definition}=component(()=>new Promise(r=>{resolve=r}))
  const pending=instance.load();definition.beforeDestroy.call(instance)
  resolve({data:{personal:{},enterprise:{},currentOrganization:{}}});await pending
  assert.equal(instance.overview,null)
})
test('request does not send a client-selected tenant, user or account',()=>{
  const api=fs.readFileSync('src/api/membership.js','utf8')
  assert.doesNotMatch(api,/data:|params:/)
  const page=fs.readFileSync('src/views/membership/index.vue','utf8')
  assert.match(page,/购买、续费和退款入口尚未开放/)
  assert.match(page,/overview\.currentOrganization/)
  assert.match(fs.readFileSync('src/layout/navBars/breadcrumb/user.vue','utf8'),/command="\/membership"/)
})
