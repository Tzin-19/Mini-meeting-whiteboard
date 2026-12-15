import { paintStep, pixelSize, repaint } from '../../utils/canvasUtils.js'
import { exportCanvas } from '../../utils/exportCanvas.js'

export function createBoardRenderer(canvas) {
  const visible = canvas.getContext('2d')
  // Một bản đệm chỉ chứa nét đã được máy chủ xác nhận, theo đúng thứ tự.
  const confirmed = document.createElement('canvas').getContext('2d')
  const pending = new Map()
  let history = []

  function refresh() {
    visible.drawImage(confirmed.canvas, 0, 0)
    for (const step of pending.values()) paintStep(visible, step)
  }

  function resize() {
    const { width } = canvas.getBoundingClientRect()
    if (!width) return
    const size = pixelSize(width, window.devicePixelRatio || 1)
    // StrictMode có thể giữ canvas cũ và tạo lại bản đệm ở kích thước mặc định.
    if ([canvas, confirmed.canvas].every(c => c.width === size.width && c.height === size.height)) return
    Object.assign(canvas, size)
    Object.assign(confirmed.canvas, size)
    repaint(confirmed, history)
    refresh()
  }

  function reset(strokes = []) {
    pending.clear()
    history = [...strokes]
    repaint(confirmed, history)
    refresh()
  }

  function preview(step) {
    pending.set(step.clientStepId, step)
    paintStep(visible, step)
  }

  function confirm(step, mine) {
    history.push(step)
    paintStep(confirmed, step)
    // Nét của mình đã hiện ngay khi rê bút. Nếu có nét của bạn xen vào
    // thì đặt lại các nét đang chờ lên trên theo thứ tự mới.
    if (mine && pending.delete(step.clientStepId)) return
    if (pending.size) refresh()
    else paintStep(visible, step)
  }

  function reject(id) {
    if (pending.delete(id)) refresh()
  }

  function disconnect() {
    pending.clear()
    refresh()
  }

  function download(roomId) {
    return exportCanvas([...history, ...pending.values()], roomId, canvas.width)
  }

  return {
    resize, reset, preview, confirm, reject, disconnect, download,
    get sequence() { return history.length },
  }
}
