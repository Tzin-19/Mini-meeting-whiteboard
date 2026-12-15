import assert from 'node:assert/strict'
import test from 'node:test'
import {
  nextCurve, normalizePoint, paintStep, pixelSize, repaint, startPath,
} from '../frontend/src/utils/canvasUtils.js'
import { createBoardRenderer } from '../frontend/src/components/Whiteboard/boardRenderer.js'

const pen = {
  x0: 0, y0: 0.5, x1: 0.5, y1: 0.75, color: '#2563EB', size: 6, tool: 'pen',
}

test('TC14 – chuột và cảm ứng quy về cùng tọa độ dù khổ hiển thị khác nhau', () => {
  for (const width of [300, 600, 1200, 1920]) {
    const rect = { left: 70, top: 50, width, height: width * 2 / 3 }
    const point = normalizePoint({ clientX: 70 + width / 4, clientY: 50 + width / 2 }, rect)
    assert.deepEqual(point, { x: 0.25, y: 0.75 })
    assert.deepEqual(normalizePoint({ clientX: 0, clientY: 2048 }, rect), { x: 0, y: 1 })
  }
})

test('TC13 – tỉ lệ giấy không đổi khi đổi DPI hoặc kích thước', () => {
  assert.deepEqual(pixelSize(600, 2), { width: 1200, height: 800 })
  assert.deepEqual(pixelSize(4096, 2), { width: 3840, height: 2560 })
  for (const ratio of [1, 1.25, 1.5, 2, 3]) {
    const { width, height } = pixelSize(375.25, ratio)
    assert.equal(width / height, 1.5)
  }
})

test('TC01 – các đoạn Bézier liên tục và dừng đúng vị trí nhả bút', () => {
  const path = startPath({ x: 0, y: 0 })
  const first = nextCurve(path, { x: 0.4, y: 0.6 })
  assert.deepEqual(first, { x0: 0, y0: 0, cx: 0, cy: 0, x1: 0.2, y1: 0.3 })
  const last = nextCurve(path, { x: 1, y: 1 }, true)
  assert.deepEqual(last, { x0: first.x1, y0: first.y1, cx: 0.4, cy: 0.6, x1: 1, y1: 1 })
})

// Ghi lại các lệnh lên Canvas để kiểm tra thứ tự, không phụ thuộc trình duyệt.
function recordingContext() {
  const calls = []
  const ctx = {
    calls,
    canvas: { width: 1200, height: 800, getContext: () => ctx },
    beginPath() {}, moveTo() {}, lineTo() {},
    stroke() { calls.push(['stroke', this.strokeStyle, this.lineWidth]) },
    arc(x, y, r) { calls.push(['arc', x, y, r]) },
    fill() { calls.push(['fill', this.fillStyle]) },
    fillRect() { calls.splice(0, calls.length, ['background', this.fillStyle]) },
    drawImage(source) { calls.splice(0, calls.length, ...source.getContext().calls) },
  }
  return ctx
}

test('TC01, TC06, TC10 – chấm, bút, tẩy và độ dày tỉ lệ theo khổ giấy', () => {
  const ctx = recordingContext()
  repaint(ctx, [pen, { ...pen, tool: 'eraser', size: 50 }])
  assert.deepEqual(ctx.calls, [
    ['background', '#FFFFFF'], ['stroke', pen.color, 6], ['stroke', '#FFFFFF', 50],
  ])
  ctx.canvas.width *= 2
  ctx.canvas.height *= 2
  paintStep(ctx, { ...pen, x0: pen.x1, y0: pen.y1 })
  assert.deepEqual(ctx.calls.slice(-2), [['arc', 1200, 1200, 6], ['fill', pen.color]])
})

test('TC03, TC11, TC27 – xác nhận, tẩy xen kẽ, từ chối và xóa nét đang chờ', t => {
  const view = recordingContext()
  const buffer = recordingContext()
  globalThis.document = { createElement: () => buffer.canvas }
  t.after(() => { delete globalThis.document })
  const renderer = createBoardRenderer(view.canvas)
  const first = { ...pen, clientStepId: 1 }
  const second = { ...pen, clientStepId: 2, color: '#0F172A' }
  renderer.reset()
  renderer.preview(first)
  renderer.preview(second)
  renderer.confirm(first, true)
  renderer.confirm({ ...pen, tool: 'eraser' }, false)
  renderer.confirm(second, true)
  assert.equal(renderer.sequence, 3)
  assert.deepEqual(view.calls.map(entry => entry[1]), ['#FFFFFF', pen.color, '#FFFFFF', second.color])
  assert.deepEqual(view.calls, buffer.calls)
  renderer.preview({ ...pen, clientStepId: 3 })
  renderer.reject(3)
  assert.deepEqual(view.calls, buffer.calls)
  renderer.preview({ ...pen, clientStepId: 4 })
  renderer.reset()
  assert.equal(renderer.sequence, 0)
  assert.deepEqual(view.calls, [['background', '#FFFFFF']])
})

test('TC24 – StrictMode gắn lại bảng, bản đệm mới phải khớp với Canvas cũ', t => {
  const view = recordingContext()
  view.canvas.getBoundingClientRect = () => ({ width: 600 })
  const buffer = recordingContext()
  Object.assign(buffer.canvas, { width: 300, height: 150 })
  globalThis.document = { createElement: () => buffer.canvas }
  globalThis.window = { devicePixelRatio: 2 }
  t.after(() => {
    delete globalThis.document
    delete globalThis.window
  })
  const renderer = createBoardRenderer(view.canvas)
  renderer.resize()
  assert.equal(buffer.canvas.width, view.canvas.width)
  assert.equal(buffer.canvas.height, view.canvas.height)
  renderer.preview({ ...pen, clientStepId: 1 })
  renderer.confirm({ ...pen, tool: 'eraser' }, false)
  assert.deepEqual(view.calls, [
    ['background', '#FFFFFF'], ['stroke', '#FFFFFF', 6], ['stroke', pen.color, 6],
  ])
})
