// null means unlimited; zero is an exhausted resource, never a falsy/unlimited sentinel.
export function remainingQuota(limit, used = 0) {
  if (typeof limit !== 'number' || !Number.isFinite(limit)) return null
  const consumed = Number(used)
  return Math.max(0, limit - (Number.isFinite(consumed) && consumed > 0 ? consumed : 0))
}

export function isQuotaEmpty(limit, used = 0) {
  return remainingQuota(limit, used) === 0
}

export function copyQuotaDraft(item) {
  const draft = JSON.parse(JSON.stringify(item))
  draft.config.options.forEach((option) => {
    // Element InputNumber coerces null to zero; undefined preserves a genuinely blank/unlimited input.
    if (typeof option.quotaSetting !== 'number') option.quotaSetting = undefined
  })
  return draft
}
