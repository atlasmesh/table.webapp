// Mechanical, narrowly-scoped patch for the vendored/minified TinyMCE 5.10.0.
// Run explicitly after replacing the vendor asset; never run on an unknown version.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const file = path.join(__dirname, '../public/tinymce/tinymce.min.js')
const before = 'n.addEventListener("unload",function(){yi()},!1)'
const after = 'n.addEventListener("pagehide",function(){yi()},!1)'
const notice = ' * Local modification (2026-09-04): Sizzle frame cleanup uses pagehide; see PATCHES.md.\n'
const source = fs.readFileSync(file, 'utf8')
assert.ok(source.includes('Version: 5.10.0 (2021-10-11)'), 'Review a new TinyMCE version before patching')
if (source.includes(after) && !source.includes(before)) {
  assert.ok(source.includes(notice), 'Missing local patch notice')
  console.log('TinyMCE pagehide patch already applied')
} else {
  assert.equal(source.split(before).length - 1, 1, 'Expected one Sizzle cleanup listener')
  assert.ok(!source.includes(after), 'Unexpected existing patch')
  const updated = source.replace(before, after).replace(' * Version: 5.10.0', notice + ' * Version: 5.10.0')
  fs.writeFileSync(file, updated, 'utf8')
  console.log('Patched only the Sizzle iframe cleanup listener; beforeunload remains unchanged')
}
