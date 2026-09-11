const { spawnSync } = require('node:child_process')

const maximum = {
  critical: 0,
  high: 1,
  moderate: 3,
  low: 5,
  total: 9
}

const allowedPackages = new Set([
  '@riophae/vue-treeselect',
  'echarts',
  'element-ui',
  'exceljs',
  'uuid',
  'vue',
  'vue-print-nb',
  'vuex',
  'vxe-table'
])

const allowedAdvisories = new Set([1097334, 1100238, 1102416, 1119441, 1122144])
const npmArgs = ['audit', '--omit=dev', '--json']
const result = process.env.npm_execpath
  ? spawnSync(process.execPath, [process.env.npm_execpath, ...npmArgs], { encoding: 'utf8' })
  : spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', npmArgs, { encoding: 'utf8' })

if (![0, 1].includes(result.status) || !result.stdout) {
  console.error(result.stderr || '无法执行生产依赖审计。')
  process.exit(1)
}

let report
try {
  report = JSON.parse(result.stdout)
} catch (error) {
  console.error('生产依赖审计没有返回有效 JSON：', error.message)
  process.exit(1)
}

const vulnerabilities = report.metadata && report.metadata.vulnerabilities
if (!vulnerabilities) {
  console.error('生产依赖审计缺少漏洞统计。')
  process.exit(1)
}

const failures = []
for (const [severity, limit] of Object.entries(maximum)) {
  const actual = Number(vulnerabilities[severity] || 0)
  if (actual > limit) failures.push(`${severity}=${actual}，基线最多允许 ${limit}`)
}

for (const [name, vulnerability] of Object.entries(report.vulnerabilities || {})) {
  if (!allowedPackages.has(name)) failures.push(`出现新的受影响生产包：${name}`)
  for (const item of vulnerability.via || []) {
    if (typeof item === 'object' && !allowedAdvisories.has(item.source)) {
      failures.push(`出现新的安全公告：${name} / ${item.source}`)
    }
  }
}

if (failures.length) {
  console.error('生产依赖安全基线恶化：')
  for (const failure of [...new Set(failures)]) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(
  `生产依赖审计未恶化：critical=${vulnerabilities.critical}, high=${vulnerabilities.high}, ` +
    `moderate=${vulnerabilities.moderate}, low=${vulnerabilities.low}, total=${vulnerabilities.total}`
)
