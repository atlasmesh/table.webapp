const https = require('node:https')
const fs = require('node:fs')
const path = require('node:path')

const target = new URL(process.argv[2] || 'https://table.onwno.com/')
target.searchParams.set('__table_release_probe', Date.now().toString())

function request(url, redirectsLeft = 3) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        'User-Agent': 'table-webapp-release-verifier/1.0'
      }
    }, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        response.resume()
        if (!redirectsLeft) return reject(new Error('Too many redirects'))
        return resolve(request(new URL(response.headers.location, url), redirectsLeft - 1))
      }
      let body = ''
      response.setEncoding('utf8')
      response.on('data', (chunk) => { body += chunk })
      response.on('end', () => resolve({ response, body }))
    })
    req.setTimeout(20000, () => req.destroy(new Error('Request timed out')))
    req.on('error', reject)
  })
}

function appBundle(html) {
  return (html.match(/\/js\/app\.[a-f0-9]+\.js/) || [])[0] || '(missing)'
}

async function main() {
  const { response, body } = await request(target)
  const localHtml = fs.readFileSync(path.join(__dirname, '..', 'dist', 'index.html'), 'utf8')
  const cacheControl = response.headers['cache-control'] || ''
  const edgePolicy = response.headers['x-table-edge-policy'] || ''
  const checks = {
    http200: response.statusCode === 200,
    html: /^text\/html\b/i.test(response.headers['content-type'] || ''),
    noTransform: /(?:^|,)\s*no-transform\s*(?:,|$)/i.test(cacheControl),
    edgePolicy: edgePolicy === 'cf-rum-disabled-v1',
    releaseMarker: body.includes('name="table-edge-policy" content="cf-rum-disabled-v1"'),
    matomoPresent: body.includes('https://tongji.atlasmesh.io/'),
    cloudflareRumAbsent: !/static\.cloudflareinsights\.com|data-cf-beacon|beacon\.min\.js/i.test(body),
    currentBundle: appBundle(body) === appBundle(localHtml)
  }

  console.log(`URL=${target.origin}${target.pathname}`)
  console.log(`status=${response.statusCode}`)
  console.log(`cache-control=${cacheControl}`)
  console.log(`x-table-edge-policy=${edgePolicy}`)
  console.log(`local-app=${appBundle(localHtml)}`)
  console.log(`remote-app=${appBundle(body)}`)
  for (const [name, passed] of Object.entries(checks)) console.log(`${name}=${passed ? 'PASS' : 'FAIL'}`)

  if (Object.values(checks).some((passed) => !passed)) process.exitCode = 1
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
