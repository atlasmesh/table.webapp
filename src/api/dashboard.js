// 查看表单
import { getRequest } from './baseRequest'

export const workflowCountsRequest = (formKey) => getRequest(`/dashboard/workflowCounts`)
