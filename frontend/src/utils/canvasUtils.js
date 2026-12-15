// Mọi máy dùng cùng một tờ giấy 3:2. Độ dày tính theo khổ giấy gốc.
export const PAPER_WIDTH = 1200
export const PAPER_HEIGHT = 800

export function normalizePoint({ clientX, clientY }, rect) {
  const clamp = value => Math.max(0, Math.min(1, value))
  return {
    x: clamp((clientX - rect.left) / rect.width),
    y: clamp((clientY - rect.top) / rect.height),
  }
}

export function pixelSize(width, dpr) {
  // Chọn số pixel chia hết cho 3 để không làm méo hình. Giới hạn RAM ở màn hình lớn.
  const unit = Math.max(1, Math.min(1280, Math.round(width * dpr / 3)))
  return { width: 3 * unit, height: 2 * unit }
}

export function startPath(point) {
  return { tip: point, sample: point }
}

// Nối các trung điểm bằng Bézier, dùng mẫu trước làm điểm điều khiển.
// Lúc nhả bút, kết thúc đúng tại tọa độ cuối thay vì dừng ở trung điểm.
export function nextCurve(path, point, final = false) {
  const { tip, sample } = path
  const end = final ? point : {
    x: (sample.x + point.x) / 2,
    y: (sample.y + point.y) / 2,
  }
  const curve = {
    x0: tip.x, y0: tip.y, cx: sample.x, cy: sample.y, x1: end.x, y1: end.y,
  }
  path.tip = end
  path.sample = point
  return curve
}

export function paintStep(ctx, step) {
  const { x0, y0, x1, y1, cx, cy, tool, size, color } = step
  const { width, height } = ctx.canvas
  const diameter = size * width / PAPER_WIDTH
  // Tẩy bằng màu giấy để các nét tẩy có cùng kết quả khi phát lại và xuất PNG.
  const ink = tool === 'eraser' ? '#FFFFFF' : color
  ctx.beginPath()
  if (x0 === x1 && y0 === y1 && (cx == null || (cx === x0 && cy === y0))) {
    ctx.fillStyle = ink
    ctx.arc(x0 * width, y0 * height, diameter / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  ctx.lineWidth = diameter
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.strokeStyle = ink
  ctx.moveTo(x0 * width, y0 * height)
  if (cx == null) ctx.lineTo(x1 * width, y1 * height)
  else ctx.quadraticCurveTo(cx * width, cy * height, x1 * width, y1 * height)
  ctx.stroke()
}

export function repaint(ctx, steps) {
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  for (const step of steps) paintStep(ctx, step)
}
