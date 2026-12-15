import { randomUUID } from 'node:crypto'

export function createWhiteboardStore({
  maxRooms = 512,
  maxSteps = 50_000,
  maxTotalSteps = 200_000,
} = {}) {
  const boards = new Map()
  let totalSteps = 0

  function getBoardHistory(roomId) {
    if (!boards.has(roomId)) {
      if (boards.size >= maxRooms) return null
      boards.set(roomId, { epoch: randomUUID(), strokes: [] })
    }
    const { epoch, strokes } = boards.get(roomId)
    // Tách mảng để các nét đến sau không bị gửi lặp trong lần đồng bộ này.
    return { roomId, epoch, strokes: strokes.slice() }
  }

  function addStroke(roomId, stroke, epoch) {
    const board = boards.get(roomId)
    if (!board || (epoch !== undefined && epoch !== board.epoch)) {
      return { ok: false, error: 'Bảng đã thay đổi. Vui lòng vẽ lại.' }
    }
    if (board.strokes.length >= maxSteps || totalSteps >= maxTotalSteps) {
      return { ok: false, error: 'Bộ nhớ bảng đã đầy. Hãy lưu ảnh rồi xóa bảng.' }
    }
    const step = Object.freeze({
      ...stroke,
      roomId,
      epoch: board.epoch,
      seq: board.strokes.length + 1,
    })
    board.strokes.push(step)
    totalSteps++
    return { ok: true, step }
  }

  function clearBoard(roomId, epoch) {
    const board = boards.get(roomId)
    if (!board || (epoch !== undefined && epoch !== board.epoch)) {
      return { ok: false, error: 'Bảng đã thay đổi. Vui lòng kiểm tra lại.' }
    }
    // Đổi phiên để nét cũ còn trên đường truyền không xuất hiện sau lệnh xóa.
    totalSteps -= board.strokes.length
    board.strokes.length = 0
    board.epoch = randomUUID()
    return { ok: true, epoch: board.epoch }
  }

  function removeBoard(roomId) {
    const board = boards.get(roomId)
    if (!board) return
    totalSteps -= board.strokes.length
    boards.delete(roomId)
  }

  return { getBoardHistory, addStroke, clearBoard, removeBoard }
}
