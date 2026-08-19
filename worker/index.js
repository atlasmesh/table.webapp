const API_PREFIX = '/tduck-api'

function isApiRequest(pathname) {
  return pathname === API_PREFIX || pathname.startsWith(`${API_PREFIX}/`)
}

function jsonError(message, status) {
  return Response.json(
    {
      success: false,
      message
    },
    {
      status,
      headers: {
        'Cache-Control': 'no-store'
      }
    }
  )
}

export default {
  async fetch(request, env) {
    const incomingUrl = new URL(request.url)

    if (!isApiRequest(incomingUrl.pathname)) {
      return env.ASSETS.fetch(request)
    }

    if (!env.API_ORIGIN) {
      return jsonError('API origin is not configured', 500)
    }

    let apiOrigin
    try {
      apiOrigin = new URL(env.API_ORIGIN)
    } catch {
      return jsonError('API origin is invalid', 500)
    }

    if (apiOrigin.origin === incomingUrl.origin) {
      return jsonError('API origin must not point to this Worker', 500)
    }

    const upstreamUrl = new URL(
      `${incomingUrl.pathname}${incomingUrl.search}`,
      apiOrigin
    )

    try {
      return await fetch(new Request(upstreamUrl, request))
    } catch (error) {
      console.error(
        JSON.stringify({
          event: 'api_proxy_error',
          upstream: apiOrigin.origin,
          message: error instanceof Error ? error.message : String(error)
        })
      )
      return jsonError('Unable to reach API origin', 502)
    }
  }
}
