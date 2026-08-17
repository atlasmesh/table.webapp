import { getRequest, postRequest, putRequest, deleteRequest } from '../baseRequest'

// 查询msg列表
export const listMessage = (params) => getRequest('/sys/msg/page', params)

// 查询msg详细
export const getMessage = (id) => getRequest('/sys/msg/' + id)

// 新增msg
export const addMessage = (data) => postRequest('/sys/msg', data)

// 修改msg
export const updateMessage = (data) => putRequest('/sys/msg', data)

// 删除msg
export const delMessage = (id) => deleteRequest('/sys/msg/' + id)
