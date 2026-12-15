import { validStroke } from '../utils/validators.js'
import { activeMember, reply } from './member.js'

export function syncBoard(socket, context) {
  const member = activeMember(socket, context)
  if (!member) return false
  const snapshot = context.boards.getBoardHistory(member.roomId)
  if (!snapshot) return false
  socket.emit('sync-board', snapshot)
  return true
}

export function registerWhiteboardHandlers(io, socket, context) {
  let lastRequest = 0
  socket.on('request-board', (data, ack) => {
    if (!activeMember(socket, context, data, ack)) return
    const now = Date.now()
    if (now - lastRequest < 1000) {
      return reply(ack, { ok: false, error: 'Hãy chờ một giây trước khi đồng bộ lại.' })
    }
    lastRequest = now
    if (!syncBoard(socket, context)) {
      return reply(ack, { ok: false, error: 'Không thể đồng bộ bảng.' })
    }
    reply(ack, { ok: true })
  })

  socket.on('draw-step', (data, ack) => {
    const member = activeMember(socket, context, data, ack)
    if (!member) return
    if (!validStroke(data)) {
      return reply(ack, { ok: false, error: 'Nét vẽ không hợp lệ.' })
    }

    const { x0, y0, x1, y1, cx, cy, color, size, tool, clientStepId } = data
    const result = context.boards.addStroke(member.roomId, {
      x0, y0, x1, y1, cx, cy, color, size, tool, clientStepId,
      senderId: member.userId,
    }, data.epoch)
    if (!result.ok) return reply(ack, result)

    // Cả người vẽ cũng nhận thứ tự chính thức khi có nhiều người cùng vẽ.
    io.to(member.channel).emit('draw-step', result.step)
    reply(ack, { ok: true })
  })

  socket.on('clear-board', (data, ack) => {
    const member = activeMember(socket, context, data, ack)
    if (!member) return
    if (!data || Object.getPrototypeOf(data) !== Object.prototype) {
      return reply(ack, { ok: false, error: 'Yêu cầu xóa bảng không hợp lệ.' })
    }
    const result = context.boards.clearBoard(member.roomId, data.epoch)
    if (!result.ok) return reply(ack, result)
    io.to(member.channel).emit('clear-board', { roomId: member.roomId, epoch: result.epoch })
    reply(ack, { ok: true })
  })
}
