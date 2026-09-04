import { eventBus } from '@/utils/eventBus'
import request from '@/api/index'

const HEARTBEAT_INTERVAL = 20000
const HEARTBEAT_TIMEOUT = 20000
const RECONNECT_BASE_DELAY = 5000
const RECONNECT_MAX_DELAY = 60000
const NON_RETRYABLE_STATUSES = [400, 401, 403, 404]

let wsConn = null
let ticketRequest = null
let reconnectTimer = null
let reconnectAttempts = 0
let heartbeatTimer = null
let heartbeatDeadlineTimer = null
let manuallyClosed = false
let connectionGeneration = 0

function clearHeartbeat() {
  if (heartbeatTimer) clearTimeout(heartbeatTimer)
  if (heartbeatDeadlineTimer) clearTimeout(heartbeatDeadlineTimer)
  heartbeatTimer = null
  heartbeatDeadlineTimer = null
}

function startHeartbeat(socket) {
  clearHeartbeat()
  heartbeatTimer = setTimeout(() => {
    if (socket !== wsConn || socket.readyState !== WebSocket.OPEN) return
    socket.send('PING')
    heartbeatDeadlineTimer = setTimeout(() => {
      if (socket === wsConn && socket.readyState === WebSocket.OPEN) {
        socket.close(4000, 'Heartbeat timeout')
      }
    }, HEARTBEAT_TIMEOUT)
  }, HEARTBEAT_INTERVAL)
}

/** 获取 WebSocket 连接地址。 */
export function getConnUrl(ticket) {
  const { protocol, host } = location
  const wsBaseUrl = process.env.VUE_APP_API_ROOT
  return `${protocol === 'https:' ? 'wss' : 'ws'}://${host}${wsBaseUrl}/websocket?ticket=${encodeURIComponent(ticket)}`
}

function getHttpStatus(error) {
  return error && error.response ? error.response.status : null
}

function shouldReconnect(error) {
  const status = getHttpStatus(error)
  return !manuallyClosed && !NON_RETRYABLE_STATUSES.includes(status)
}

function scheduleReconnect(error) {
  if (!shouldReconnect(error)) {
    const status = getHttpStatus(error)
    if (status) console.warn(`[websocket] reconnect stopped after HTTP ${status}`)
    return
  }
  if (reconnectTimer) return
  const delay = Math.min(RECONNECT_BASE_DELAY * Math.pow(2, reconnectAttempts), RECONNECT_MAX_DELAY)
  reconnectAttempts += 1
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    requestConnection().catch(scheduleReconnect)
  }, delay)
}

function requestConnection() {
  if (manuallyClosed) return Promise.resolve()
  if (wsConn && (wsConn.readyState === WebSocket.OPEN || wsConn.readyState === WebSocket.CONNECTING)) {
    return Promise.resolve()
  }
  if (ticketRequest) return ticketRequest

  const generation = connectionGeneration
  const pendingRequest = request({ url: '/websocket-ticket', method: 'post', silent: true })
    .then((response) => {
      if (manuallyClosed || generation !== connectionGeneration) return
      if (!response || !response.data) throw new Error('WebSocket ticket is empty')
      initWebSocket(getConnUrl(response.data))
    })
    .catch((error) => {
      if (manuallyClosed || generation !== connectionGeneration) return
      throw error
    })
    .finally(() => {
      if (ticketRequest === pendingRequest) ticketRequest = null
    })
  ticketRequest = pendingRequest
  return ticketRequest
}

export function connectWebSocket() {
  manuallyClosed = false
  return requestConnection().catch((error) => {
    scheduleReconnect(error)
  })
}

/** 初始化单一 WebSocket 连接。 */
export function initWebSocket(url) {
  if (manuallyClosed) return
  if (wsConn && (wsConn.readyState === WebSocket.OPEN || wsConn.readyState === WebSocket.CONNECTING)) return

  const socket = new WebSocket(url)
  wsConn = socket

  socket.onopen = () => {
    if (socket !== wsConn) return
    reconnectAttempts = 0
    console.info('[websocket] connected')
    startHeartbeat(socket)
  }

  socket.onerror = () => {
    if (socket === wsConn) console.warn('[websocket] connection error')
  }

  socket.onmessage = (event) => {
    if (socket !== wsConn) return
    startHeartbeat(socket)
    if (event.data === 'PONG') return
    try {
      const message = JSON.parse(event.data)
      if (message && message.msgType) eventBus.$emit(message.msgType, message.body)
    } catch (error) {
      console.warn('[websocket] ignored malformed message')
    }
  }

  socket.onclose = () => {
    if (socket !== wsConn) return
    clearHeartbeat()
    wsConn = null
    scheduleReconnect()
  }
}

export function disconnectWebSocket() {
  manuallyClosed = true
  connectionGeneration += 1
  ticketRequest = null
  clearHeartbeat()
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  reconnectAttempts = 0
  const socket = wsConn
  wsConn = null
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    socket.close(1000, 'Client disconnected')
  }
}
