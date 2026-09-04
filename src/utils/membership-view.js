export const capabilityLabels = {
  'feature.export': '数据导出',
  'feature.branding': '品牌定制',
  'form.limit': '表单额度',
  'storage.bytes': '存储额度（字节）',
  'member.seats': '组织席位'
}
export function capabilityRows(values) {
  return Object.keys(capabilityLabels)
    .filter((key) => values && Object.prototype.hasOwnProperty.call(values, key))
    .map((key) => ({
      key,
      label: capabilityLabels[key],
      value: typeof values[key] === 'boolean' ? (values[key] ? '已开通' : '未开通') : String(values[key])
    }))
}
export function membershipState(state) {
  return (
    { ACTIVE: '生效中', REVOKED: '已撤销', EXPIRED: '已到期', SCHEDULED: '待生效', PENDING: '待确认' }[state] ||
    '待核对'
  )
}
export function membershipTime(value) {
  if (value === null || value === undefined || value === '') return '—'
  const date = new Date(Number(value))
  return Number.isFinite(date.getTime()) ? date.toLocaleString('zh-CN', { hour12: false }) : '—'
}
