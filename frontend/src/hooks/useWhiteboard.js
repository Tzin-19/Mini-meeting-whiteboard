import { useLayoutEffect, useRef, useState } from 'react'
import { createBoardRenderer } from '../components/Whiteboard/boardRenderer.js'
import { nextCurve, normalizePoint, startPath } from '../utils/canvasUtils.js'

const ACK_TIMEOUT = 8000

function attachBoard(canvas, socket, roomId, setReady, setError) {
  const renderer = createBoardRenderer(canvas)
  let epoch = null
  let drawing = null
  let frame = null
  let latest = null
  let stepNumber = 0
  let clearing = false
  let active = true

  function stop() {
    cancelAnimationFrame(frame)
    frame = latest = drawing = null
  }

  function sync(data) {
    if (data.roomId !== roomId) return
    stop()
    epoch = data.epoch
    clearing = false
    renderer.reset(data.strokes)
    setReady(true)
    setError('')
  }

  function disconnect() {
    stop()
    epoch = null
    renderer.disconnect()
    setReady(false)
  }

  function receive(step) {
    if (step.roomId !== roomId || step.epoch !== epoch || step.seq <= renderer.sequence) return
    if (step.seq !== renderer.sequence + 1) {
      // Khi thiếu một gói, chờ bản đầy đủ thay vì vẽ sai thứ tự nét tẩy.
      disconnect()
      socket.timeout(ACK_TIMEOUT).emit('request-board', { roomId }, (err, result) => {
        if (active && !epoch && (err || !result?.ok)) {
          setError(result?.error || 'Không thể đồng bộ. Hãy vào lại phòng.')
        }
      })
      return
    }
    renderer.confirm(step, step.senderId === socket.id)
  }

  function send(curve) {
    const step = { ...drawing.brush, ...curve, roomId, epoch, clientStepId: ++stepNumber }
    if (!socket) {
      renderer.confirm(step, false)
      return
    }
    renderer.preview(step)
    socket.timeout(ACK_TIMEOUT).emit('draw-step', step, (err, result) => {
      if (!active || epoch !== step.epoch || (!err && result?.ok)) return
      renderer.reject(step.clientStepId)
      stop()
      setError(result?.error || 'Không nhận được xác nhận nét vẽ.')
    })
  }

  function start(event, brush) {
    if (!epoch || clearing || drawing || event.button !== 0 || (socket && !socket.connected)) return
    canvas.setPointerCapture(event.pointerId)
    const point = normalizePoint(event, canvas.getBoundingClientRect())
    drawing = { id: event.pointerId, path: startPath(point), brush }
    setError('')
    send({ x0: point.x, y0: point.y, x1: point.x, y1: point.y })
  }

  function move(event) {
    if (!drawing || drawing.id !== event.pointerId) return
    latest = normalizePoint(event, canvas.getBoundingClientRect())
    if (frame !== null) return
    frame = requestAnimationFrame(() => {
      frame = null
      send(nextCurve(drawing.path, latest))
    })
  }

  function finish(event) {
    if (!drawing || drawing.id !== event.pointerId) return
    // pointercancel và lostpointercapture có thể báo tọa độ (0,0) không hợp lệ.
    const point = event.type === 'pointerup'
      ? normalizePoint(event, canvas.getBoundingClientRect()) : latest
    if (frame !== null && (latest.x !== point.x || latest.y !== point.y)) {
      send(nextCurve(drawing.path, latest))
    }
    const { tip } = drawing.path
    if (point && (point.x !== tip.x || point.y !== tip.y)) send(nextCurve(drawing.path, point, true))
    stop()
  }

  function clear() {
    if (!epoch || clearing) return
    if (!socket) return sync({ roomId, epoch: 'local' })
    stop()
    clearing = true
    const request = { roomId, epoch }
    socket.timeout(ACK_TIMEOUT).emit('clear-board', request, (err, result) => {
      if (!active || epoch !== request.epoch || (!err && result?.ok)) return
      clearing = false
      setError(result?.error || 'Không nhận được xác nhận xóa bảng.')
    })
  }

  async function download() {
    try {
      await renderer.download(roomId)
    } catch {
      if (active) setError('Không thể tải ảnh PNG. Hãy thử lại.')
    }
  }

  const observer = new ResizeObserver(renderer.resize)
  observer.observe(canvas)
  window.addEventListener('resize', renderer.resize)
  renderer.resize()
  renderer.reset()
  setError('')
  if (socket) {
    setReady(false)
    socket.on('sync-board', sync)
    socket.on('draw-step', receive)
    socket.on('clear-board', sync)
    socket.on('disconnect', disconnect)
  } else {
    sync({ roomId, epoch: 'local' })
  }

  function destroy() {
    active = false
    stop()
    observer.disconnect()
    window.removeEventListener('resize', renderer.resize)
    socket?.off('sync-board', sync)
    socket?.off('draw-step', receive)
    socket?.off('clear-board', sync)
    socket?.off('disconnect', disconnect)
  }

  return { start, move, finish, clear, download, destroy }
}

export function useWhiteboard(socket, roomId) {
  const canvasRef = useRef(null)
  const session = useRef(null)
  const [tool, setTool] = useState('pen')
  const [color, setColor] = useState('#2563EB')
  const [size, setSize] = useState(5)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useLayoutEffect(() => {
    const board = attachBoard(canvasRef.current, socket, roomId, setReady, setError)
    session.current = board
    return board.destroy
  }, [socket, roomId])

  function selectColor(value) {
    setColor(value)
    setTool('pen')
  }

  const finish = event => session.current.finish(event)
  return {
    canvasRef, ready, error, dismissError: () => setError(''),
    controls: {
      tool, setTool, color, selectColor, size, setSize,
      clear: () => session.current.clear(),
      download: () => session.current.download(),
    },
    pointerEvents: {
      onPointerDown: event => session.current.start(event, { tool, color, size }),
      onPointerMove: event => session.current.move(event),
      onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish,
    },
  }
}
