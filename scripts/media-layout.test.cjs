const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const projectRoot = path.resolve(__dirname, '..')

function read(relativePath) {
  return fs.readFileSync(path.join(projectRoot, relativePath), 'utf8')
}

function vueFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = path.join(directory, entry.name)
    if (entry.isDirectory()) return vueFiles(absolutePath)
    return entry.isFile() && entry.name.endsWith('.vue') ? [absolutePath] : []
  })
}

test('rich-content images keep their intrinsic aspect ratio at responsive widths', () => {
  const generatedForm = read('src/formgen/src/components/GenerateForm/index.vue')
  const description = read('src/formgen/src/components/FormItem/DescText/index.vue')
  const editor = read('src/components/tinymce/index.vue')

  for (const source of [generatedForm, description, editor]) {
    assert.match(source, /height\s*:\s*auto(?:\s*!important)?/)
    assert.match(source, /object-fit\s*:\s*contain/)
  }
  assert.doesNotMatch(generatedForm, /(?:^|\n)\s*width\s*:\s*95vw/s)
})

test('fixed-size dynamic image surfaces declare an explicit crop or contain policy', () => {
  const contracts = [
    ['src/components/ImageUpload/index.vue', /fit="contain"/],
    ['src/views/form/data/components/ImgList.vue', /fit="contain"/],
    ['src/views/project/theme/index.vue', /fit="cover"/],
    ['src/formgen/src/components/FormItem/TGoods/index.vue', /fit="contain"/],
    ['src/views/project/template/index.vue', /object-fit:\s*cover/],
    ['src/views/form/setting/share.vue', /object-fit:\s*cover/],
    ['src/views/uniapp/nav/index.vue', /object-fit:\s*contain/],
    ['src/views/uniapp/banner/index.vue', /object-fit:\s*cover/],
    ['src/views/system/user/profile/userAvatar.vue', /object-fit:\s*cover/],
    ['src/layout/navBars/breadcrumb/user.vue', /object-fit:\s*cover/]
  ]

  for (const [relativePath, expected] of contracts) {
    assert.match(read(relativePath), expected, relativePath)
  }
  assert.doesNotMatch(read('src/components/ImageUpload/index.vue'), /fit="fill"/)
})

test('fixed-size Element images cannot silently fall back to stretching', () => {
  for (const absolutePath of vueFiles(path.join(projectRoot, 'src'))) {
    const source = fs.readFileSync(absolutePath, 'utf8')
    assert.doesNotMatch(source, /<el-image\b[^>]*\bfit="fill"/s, path.relative(projectRoot, absolutePath))

    const imageTags = source.match(/<el-image\b[\s\S]*?(?:\/>|>)/g) || []
    for (const tag of imageTags) {
      const hasFixedBox = /style="[^"]*width\s*:[^"]*height\s*:/s.test(tag)
      if (hasFixedBox) {
        assert.match(tag, /\b:?(?:fit)="[^"]+"/, `${path.relative(projectRoot, absolutePath)}: ${tag}`)
      }
    }
  }
})

test('signature previews never stretch and carousel styles attach to the component', () => {
  assert.match(read('src/formgen/src/components/FormItem/SignPad/index.vue'), /object-fit:\s*contain/)
  assert.match(read('src/formgen/src/components/FormItem/SignPad/mobile.vue'), /object-fit:\s*contain/)

  const carousel = read('src/formgen/src/components/FormItem/TImageCarousel/index.vue')
  assert.match(carousel, /<el-carousel class="t-form-carousel"/)
  assert.doesNotMatch(carousel, /classs=/)
})
