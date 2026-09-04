// Static inventory only. A listed handler is NOT proof of functional test coverage.
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(file) : file.endsWith('.vue') ? [file] : []
  })
}
const files = walk(path.join(root,'src/views')).sort().map(file => {
  const source = fs.readFileSync(file,'utf8')
  return {
    file: path.relative(root,file).replaceAll('\\','/'),
    buttons: (source.match(/<(?:el-button|button|van-button)\b/g)||[]).length,
    clicks: [...source.matchAll(/@click(?:\.[\w-]+)*="([^"]+)"/g)].map(match=>match[1]),
    permissions: [...source.matchAll(/v-hasPermi="([^"]+)"/g)].map(match=>match[1])
  }
})
console.log(JSON.stringify({
  scope:'src/views/**/*.vue (excludes nested shared/formgen components; static occurrences, not runtime button count)',
  views:files.length,buttonOccurrences:files.reduce((n,f)=>n+f.buttons,0),
  clickOccurrences:files.reduce((n,f)=>n+f.clicks.length,0),
  coverage:'NOT_TESTED_BY_INVENTORY', files
},null,2))
