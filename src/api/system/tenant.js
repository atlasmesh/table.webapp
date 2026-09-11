import request from '@/api/index'

export function listTenant(query) {
  return request({
    url: '/system/tenant/page',
    method: 'get',
    params: query
  })
}

export function createTenant(data) {
  return request({
    url: '/system/tenant',
    method: 'post',
    data
  })
}

export function getTenant(tenantId) {
  return request({
    url: `/system/tenant/${tenantId}`,
    method: 'get'
  })
}

export function updateTenant(data) {
  return request({
    url: '/system/tenant',
    method: 'put',
    data
  })
}

export function updateTenantStatus(data) {
  return request({
    url: '/system/tenant/status',
    method: 'put',
    data
  })
}

export function getTenantUsage(tenantId) {
  return request({
    url: `/system/tenant/${tenantId}/usage`,
    method: 'get'
  })
}

export function archiveTenant(tenantId) {
  return request({
    url: `/system/tenant/${tenantId}/archive`,
    method: 'put'
  })
}

export function restoreTenant(tenantId, confirmTenantCode) {
  return request({
    url: `/system/tenant/${tenantId}/restore`,
    method: 'put',
    data: { confirmTenantCode }
  })
}

export function listTenantMembers(tenantId, query) {
  return request({
    url: `/system/tenant/${tenantId}/members/page`,
    method: 'get',
    params: query
  })
}

export function getTenantMemberOptions(tenantId) {
  return request({
    url: `/system/tenant/${tenantId}/members/options`,
    method: 'get'
  })
}

export function getTenantDepartmentPosts(tenantId, deptId) {
  return request({
    url: `/system/tenant/${tenantId}/members/department-posts`,
    method: 'get',
    params: { deptId }
  })
}

export function getTenantMember(tenantId, userId) {
  return request({
    url: `/system/tenant/${tenantId}/members/${userId}`,
    method: 'get'
  })
}

export function createTenantMember(tenantId, data) {
  return request({
    url: `/system/tenant/${tenantId}/members`,
    method: 'post',
    data
  })
}

export function updateTenantMember(tenantId, userId, data) {
  return request({
    url: `/system/tenant/${tenantId}/members/${userId}`,
    method: 'put',
    data
  })
}

export function updateTenantMemberStatus(tenantId, userId, status) {
  return request({
    url: `/system/tenant/${tenantId}/members/${userId}/status`,
    method: 'put',
    data: { status }
  })
}

export function resetTenantMemberPassword(tenantId, userId, password) {
  return request({
    url: `/system/tenant/${tenantId}/members/${userId}/password`,
    method: 'put',
    data: { password }
  })
}

export function deleteTenantMember(tenantId, userId) {
  return request({
    url: `/system/tenant/${tenantId}/members/${userId}`,
    method: 'delete'
  })
}

export function listTenantPlans(query) {
  return request({
    url: '/system/tenant/plan/page',
    method: 'get',
    params: query
  })
}

export function listTenantPlanOptions() {
  return request({
    url: '/system/tenant/plan/options',
    method: 'get'
  })
}

export function listPlanPermissions() {
  return request({
    url: '/system/tenant/plan/permissions',
    method: 'get'
  })
}

export function createTenantPlan(data) {
  return request({
    url: '/system/tenant/plan',
    method: 'post',
    data
  })
}

export function updateTenantPlan(data) {
  return request({
    url: '/system/tenant/plan',
    method: 'put',
    data
  })
}

export function updateTenantPlanStatus(data) {
  return request({
    url: '/system/tenant/plan/status',
    method: 'put',
    data
  })
}
