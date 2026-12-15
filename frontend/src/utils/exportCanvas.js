import { PAPER_WIDTH, pixelSize, repaint } from './canvasUtils.js'

export async function exportCanvas(steps, roomId, width) {
  const output = document.createElement('canvas')
  Object.assign(output, pixelSize(Math.max(width, 2 * PAPER_WIDTH), 1))
  repaint(output.getContext('2d'), steps)
  const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Không thể tạo ảnh PNG.')
  const url = URL.createObjectURL(blob)
  try {
    const link = document.createElement('a')
    link.href = url
    link.download = `whiteboard-${roomId}-${Date.now()}.png`
    link.click()
  } finally {
    // Trình duyệt cần thời gian nhận URL trước khi thu hồi.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
