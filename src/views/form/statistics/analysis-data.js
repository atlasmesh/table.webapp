function countValue(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return 0
  const count = Number(value)
  return Number.isFinite(count) && count >= 0 ? count : 0
}

export function normalizeAnalysisItem(item) {
  const source = item && typeof item === 'object' ? item : {}
  const sourceMap = source.map && typeof source.map === 'object' && !Array.isArray(source.map) ? source.map : {}
  const names = Array.isArray(source.fieldName) ? source.fieldName : Object.keys(sourceMap)
  const counts = Array.isArray(source.data) ? source.data : null
  const fieldName = names.map((name) => String(name == null ? '' : name))
  const data = fieldName.map((name, index) => countValue(counts ? counts[index] : sourceMap[name]))
  const map = Object.create(null)
  fieldName.forEach((name, index) => {
    map[name] = data[index]
  })
  return {
    ...source,
    fieldName,
    data,
    map,
    chartType: ['pie', 'bar', 'line'].includes(source.chartType) ? source.chartType : 'pie'
  }
}

export function analysisTableRows(item) {
  const normalized = normalizeAnalysisItem(item)
  const total = normalized.data.reduce((sum, count) => sum + count, 0)
  return normalized.fieldName.map((fieldName, index) => ({
    fieldName,
    data: normalized.data[index],
    proportion: (total > 0 ? (normalized.data[index] / total) * 100 : 0).toFixed(2) + '%'
  }))
}
