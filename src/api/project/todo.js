import { getRequest, postRequest, putRequest, deleteRequest } from '../baseRequest'

// 查询待填写表单列表
export const listTodo = (params) => getRequest('/user/form/todo/page', params)

// 查询待填写表单列表
export const listAllTodo = (params) => getRequest('/user/form/todo/pageAll', params)

// 分配给用户
export const assignTodo = (data) => postRequest('/user/form/todo/assign', data)

// 删除待填写表单
export const delTodo = (data) => postRequest('/user/form/todo/delete', data)
