// Both explicit files and directory index components are valid menu targets.
export function resolveViewPath(view, availablePaths) {
  const normalized = String(view || '')
    .replace(/^\/+/, '')
    .replace(/\.vue$/, '')
    .replace(/\/+$/, '')
  return [`./${normalized}.vue`, `./${normalized}/index.vue`].find((path) => availablePaths.has(path))
}

// Preserve existing unique names; qualify collisions before menus, tags and the
// router consume the same records. URL paths and permission metadata stay intact.
export function ensureUniqueRouteNames(routes, reservedRoutes = []) {
  const records = []
  const reserved = new Set()
  const counts = new Map()
  function visit(items, parentPath, callback) {
    items.forEach((route) => {
      if (Array.isArray(route)) return visit(route, parentPath, callback)
      const path = route.path.startsWith('/') ? route.path : `${parentPath}/${route.path}`
      callback(route, path)
      if (route.children) visit(route.children, path, callback)
    })
  }
  visit(reservedRoutes, '', (route) => {
    if (route.name) reserved.add(route.name)
  })
  visit(routes, '', (route, path) => {
    if (!route.name) return
    records.push({ route, path })
    counts.set(route.name, (counts.get(route.name) || 0) + 1)
  })
  const used = new Set([...reserved, ...counts.keys()])
  records.forEach(({ route, path }) => {
    if (counts.get(route.name) === 1 && !reserved.has(route.name)) return
    const base = `${route.name}:${path}`
    let name = base
    let suffix = 2
    while (used.has(name)) name = `${base}:${suffix++}`
    used.add(name)
    route.name = name
  })
  return routes
}
