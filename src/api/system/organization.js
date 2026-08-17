import { getRequest } from '../baseRequest'

// 查询部门员工列表
export const getDepartmentListRequest = (params) => getRequest('/organization/departments', params)
// 查询部门员工列表
export const getEmpTreeRequest = (params) => getRequest('/organization/empTrees', params)
// 查询部门员工列表
export const getEmployeeListRequest = (params) => getRequest('/organization/employees', params)
// 查询角色列表
export const getRoleListRequest = (params) => getRequest('/organization/roles', params)
// 查询岗位列表
export const getPostListRequest = (params) => getRequest('/organization/posts', params)
