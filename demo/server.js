import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import express from 'express'
import { Server } from 'socket.io'
import { createWhiteboardStore } from '../backend/src/rooms/whiteboardStore.js'
import { registerChatHandlers } from '../backend/src/sockets/chatSocket.js'
import { registerWhiteboardHandlers, syncBoard } from '../backend/src/sockets/whiteboardSocket.js'
import { reply } from '../backend/src/sockets/member.js'

function readField(value, limit) {
  if (typeof value !== 'string' || /\p{Cc}/u.test(value)) return ''
  const trimmed = value.trim()
  return trimmed.length <= limit ? trimmed : ''
}

// Adapter này chỉ dành cho demo một tiến trình với Socket.IO InMemoryAdapter.
export function createDemoServer() {
  const app = express()
  const server = createServer(app)
  const io = new Server(server, { maxHttpBufferSize: 64 * 1024 })
  const context = {
    boards: createWhiteboardStore(),
    getMember: socket => socket.data.member,
  }

  io.on('connection', socket => {
    registerWhiteboardHandlers(io, socket, context)
    registerChatHandlers(io, socket, context)

    function leave() {
      const member = socket.data.member
      if (!member) return
      socket.data.member = null
      if (socket.connected) socket.leave(member.channel)
      if (!io.sockets.adapter.rooms.has(member.channel)) {
        context.boards.removeBoard(member.roomId)
      }
    }

    socket.on('join-room', (data, ack) => {
      const roomId = readField(data?.roomId, 64)
      const userName = readField(data?.userName, 50)
      if (!roomId || !userName) {
        return reply(ack, { ok: false, error: 'Tên hoặc mã phòng không hợp lệ.' })
      }
      if (socket.data.member?.roomId !== roomId) leave()
      const channel = `meeting:${roomId}`
      socket.join(channel)
      socket.data.member = { roomId, channel, userName, userId: socket.id }
      if (!syncBoard(socket, context)) {
        leave()
        return reply(ack, { ok: false, error: 'Máy chủ đã đạt giới hạn phòng.' })
      }
      reply(ack, { ok: true, userId: socket.id })
    })
    socket.on('leave-room', (data, ack) => {
      leave()
      reply(ack, { ok: true })
    })
    socket.on('disconnect', leave)
  })
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3001)
  createDemoServer().listen(port, '127.0.0.1', () => {
    console.log(`Máy chủ demo đang chạy tại http://127.0.0.1:${port}`)
  })
}
