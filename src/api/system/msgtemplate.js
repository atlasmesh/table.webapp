import { deleteRequest, getRequest, postRequest, putRequest } from '../baseRequest'

// 查询message列表
export const pageMsgTemplate = (params) => getRequest('/sys/msg/template/page', params)

export const listMsgTemplate = (params) => getRequest('/sys/msg/template/list', params)

// 查询message详细
export const getMsgTemplate = (id) => getRequest('/sys/msg/template/' + id)

// 新增message
export const addMsgTemplate = (data) => postRequest('/sys/msg/template', data)

// 修改message
export const updateMsgTemplate = (data) => putRequest('/sys/msg/template', data)

// 删除message
export const delMsgTemplate = (id) => deleteRequest('/sys/msg/template/' + id)

export const sendTemplateMsg = (data) => postRequest('/sys/msg/template/sendMsg', data)
/**
 * 同步微信模板消息
 */
export const syncWxTemplateMsg = (data) => postRequest('/sys/msg/template/syncWxMpMsgTemplate', data)
