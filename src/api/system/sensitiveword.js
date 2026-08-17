import { getRequest, postRequest } from '../baseRequest'

// 查询敏感词库列表
export const listSensitiveWord = (params) => getRequest('/system/sensitiveWord/page', params)

// 查询敏感词库详细
export const getSensitiveWord = (id) => getRequest('/system/sensitiveWord/' + id)

// 新增敏感词库
export const addSensitiveWord = (data) => postRequest('/system/sensitiveWord/add', data)

// 修改敏感词库
export const updateSensitiveWord = (data) => postRequest('/system/sensitiveWord/update', data)

// 删除敏感词库
export const delSensitiveWord = (id) => postRequest('/system/sensitiveWord/delete/' + id)
// 删除敏感词库
export const syncWords = (id) => postRequest('/system/sensitiveWord/syncWords/')
