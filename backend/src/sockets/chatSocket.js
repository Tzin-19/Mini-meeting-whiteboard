import { randomUUID } from 'node:crypto'
import { validMessage } from '../utils/validators.js'
import { activeMember, reply } from './member.js'

export function registerChatHandlers(io, socket, context) {
  const sentAt = []
  socket.on('chat-message', (data, ack) => {
    const member = activeMember(socket, context, data, ack)
    if (!member) return
    if (!validMessage(data?.message)) {
      return reply(ack, { ok: false, error: 'Hãy nhập từ 1 đến 2000 ký tự.' })
    }

    const timestamp = Date.now()
    while (sentAt.length && sentAt[0] <= timestamp - 5000) sentAt.shift()
    if (sentAt.length >= 8) {
      return reply(ack, { ok: false, error: 'Bạn gửi quá nhanh. Hãy thử lại sau vài giây.' })
    }
    sentAt.push(timestamp)
    io.to(member.channel).emit('chat-message', {
      id: randomUUID(),
      roomId: member.roomId,
      senderId: member.userId,
      senderName: member.userName,
      message: data.message.trim(),
      timestamp,
    })
    reply(ack, { ok: true })
  })
}
