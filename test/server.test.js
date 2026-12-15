import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { io } from 'socket.io-client'
import { createWhiteboardStore } from '../backend/src/rooms/whiteboardStore.js'
import { validMessage, validStroke } from '../backend/src/utils/validators.js'
import { createDemoServer } from '../demo/server.js'

const pen = { x0: 0, y0: 0.25, x1: 1, y1: 0.75, size: 5, color: '#2563EB', tool: 'pen' }
const eraser = { ...pen, cx: 0.5, cy: 0.4, size: 50, tool: 'eraser' }

test('Kiểm tra biên tọa độ, màu, công cụ, độ dày và tin nhắn', () => {
  assert.ok(validStroke(pen))
  assert.ok(validStroke(eraser))
  for (const invalid of [
    { x0: -1 }, { x1: 1.1 }, { y0: NaN }, { y1: Infinity }, { x0: '0' },
    { cx: 0 }, { cx: 0.5, cy: 1.5 }, { color: '#FFF' }, { color: '#FF00ZZ' },
    { size: -1 }, { size: 51 }, { size: 1.5 }, { tool: 'paint' }, { clientStepId: {} },
  ]) {
    assert.equal(validStroke({ ...pen, ...invalid }), false)
  }
  assert.ok(validMessage('a'.repeat(2000)))
  for (const invalid of [null, 0, '', ' \n  ', 'a'.repeat(2001)]) {
    assert.equal(validMessage(invalid), false)
  }
})

test('Kho bảng giới hạn bộ nhớ theo phòng và toàn cục, giữ nguyên lịch sử khi đầy', () => {
  const store = createWhiteboardStore({ maxRooms: 2, maxSteps: 2, maxTotalSteps: 3 })
  const first = store.getBoardHistory('a')
  store.getBoardHistory('b')
  assert.equal(store.getBoardHistory('c'), null)
  assert.ok(store.addStroke('a', pen).ok)
  assert.ok(store.addStroke('a', eraser).ok)
  assert.equal(store.addStroke('a', pen).ok, false)
  assert.equal(first.strokes.length, 0)
  assert.deepEqual(store.getBoardHistory('a').strokes.map(step => step.tool), ['pen', 'eraser'])
  assert.ok(store.addStroke('b', pen).ok)
  assert.equal(store.addStroke('b', pen).ok, false)
  assert.ok(store.clearBoard('a', first.epoch).ok)
  assert.equal(store.addStroke('a', pen, first.epoch).ok, false)
  assert.ok(store.addStroke('b', eraser).ok)
  store.removeBoard('b')
  assert.ok(store.getBoardHistory('c'))
  assert.ok(store.addStroke('c', pen).ok)
  assert.ok(store.addStroke('c', pen).ok)
})

// Mỗi ca dùng máy chủ và cổng riêng. Đợi phản hồi thay cho chờ một khoảng cố định.
async function launch(t) {
  const server = createDemoServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const clients = []
  t.after(async () => {
    for (const client of clients) client.disconnect()
    await new Promise(resolve => server.close(resolve))
  })
  return async (roomId, userName = 'Hữu Thọ') => {
    const socket = io(`http://127.0.0.1:${server.address().port}`, {
      forceNew: true, transports: ['websocket'], reconnection: false,
    })
    clients.push(socket)
    const events = { steps: [], messages: [], clears: [], snapshots: [] }
    socket.on('draw-step', step => events.steps.push(step))
    socket.on('chat-message', message => events.messages.push(message))
    socket.on('clear-board', data => events.clears.push(data))
    socket.on('sync-board', data => events.snapshots.push(data))
    const send = (name, data) => socket.timeout(3000).emitWithAck(name, data)
    async function join(id) {
      const count = events.snapshots.length
      const result = await send('join-room', { roomId: id, userName })
      assert.deepEqual(result, { ok: true, userId: socket.id })
      assert.equal(events.snapshots.length, count + 1)
      assert.equal(events.snapshots.at(-1).roomId, id)
      return events.snapshots.at(-1)
    }
    if (roomId) await join(roomId)
    return { socket, send, join, ...events }
  }
}

test('TC02,03,04,05,06,07,08,11 – Vẽ, tẩy, xóa và đồng bộ đúng phạm vi', async t => {
  const connect = await launch(t)
  const a = await connect('a')
  const b = await connect('a')
  const other = await connect('b')
  const { epoch } = a.snapshots[0]
  const results = await Promise.all([
    a.send('draw-step', { ...pen, epoch, clientStepId: 1 }),
    b.send('draw-step', { ...eraser, epoch, clientStepId: 1 }),
  ])
  assert.ok(results.every(result => result.ok))
  const newcomer = await connect('a')
  await Promise.all([a.send('request-board', {}), b.send('request-board', {})])
  assert.deepEqual(a.steps, b.steps)
  assert.deepEqual(a.steps, newcomer.snapshots[0].strokes)
  assert.deepEqual(a.steps.map(step => step.seq), [1, 2])
  assert.deepEqual(a.steps.map(step => step.tool).sort(), ['eraser', 'pen'])
  assert.equal(a.steps.find(step => step.tool === 'eraser').cy, eraser.cy)
  assert.ok(a.steps.every(step => step.clientStepId === 1))
  assert.ok((await other.send('draw-step', pen)).ok)
  assert.ok((await b.send('clear-board', { roomId: 'a', epoch })).ok)
  const after = await connect('a')
  const otherBoard = await other.join('b')
  await newcomer.send('request-board', { roomId: 'a' })
  await a.join('a')
  assert.equal(b.clears.length, 1)
  assert.deepEqual(newcomer.clears, b.clears)
  assert.deepEqual(a.clears, b.clears)
  assert.notEqual(b.clears[0].epoch, epoch)
  assert.deepEqual(after.snapshots[0].strokes, [])
  assert.equal(other.steps.length, 1)
  assert.equal(other.clears.length, 0)
  assert.equal(otherBoard.strokes.length, 1)
})

test('TC15,16,17,20 – Chat chỉ trong phòng, trùng tên, giả danh và chống spam', async t => {
  const connect = await launch(t)
  const a = await connect('a')
  const b = await connect('a')
  const other = await connect('b')
  for (const message of ['   ', 'a'.repeat(2001), []]) {
    assert.equal((await a.send('chat-message', { message })).ok, false)
  }
  const sentAt = Date.now()
  assert.ok((await a.send('chat-message', {
    message: '  Xin chào  ', senderName: 'Giả mạo', senderId: b.socket.id, timestamp: 1,
  })).ok)
  assert.ok((await b.send('chat-message', { message: 'Chào bạn' })).ok)
  await a.send('request-board', {})
  await other.send('request-board', {})
  assert.deepEqual(a.messages, b.messages)
  assert.equal(other.messages.length, 0)
  assert.equal(a.messages.length, 2)
  const first = a.messages.find(item => item.message === 'Xin chào')
  const second = a.messages.find(item => item.message === 'Chào bạn')
  assert.equal(first.senderId, a.socket.id)
  assert.equal(second.senderId, b.socket.id)
  assert.equal(first.senderName, 'Hữu Thọ')
  assert.equal(second.senderName, first.senderName)
  assert.ok(first.timestamp >= sentAt)
  assert.notEqual(first.id, second.id)
  for (let index = 1; index < 8; index++) {
    assert.ok((await a.send('chat-message', { message: String(index) })).ok)
  }
  assert.equal((await a.send('chat-message', { message: 'Tin thứ 9' })).ok, false)
  assert.equal(a.messages.length, 9)
})

test('TC21,22,25 – Kết nối lại, chuyển phòng, xóa dữ liệu sau khi người cuối rời phòng', async t => {
  const connect = await launch(t)
  const a = await connect('a')
  const b = await connect('a')
  const oldId = a.socket.id
  await a.send('draw-step', pen)
  a.socket.disconnect()
  await b.send('draw-step', eraser)
  a.socket.connect()
  const recovered = await a.join('a')
  assert.notEqual(a.socket.id, oldId)
  assert.deepEqual(recovered.strokes.map(step => step.seq), [1, 2])
  assert.deepEqual((await a.join('b')).strokes, [])
  await b.send('draw-step', pen)
  await b.send('chat-message', { message: 'Phòng cũ' })
  await a.send('request-board', {})
  assert.equal(a.messages.length, 0)
  assert.equal(a.steps.length, 1)
  assert.deepEqual(a.snapshots.at(-1).strokes, [])
  assert.ok((await b.send('leave-room', {})).ok)
  assert.equal((await b.send('draw-step', pen)).ok, false)
  const fresh = await a.join('a')
  assert.deepEqual(fresh.strokes, [])
  assert.notEqual(fresh.epoch, recovered.epoch)
})

test('TC23 – Từ chối dữ liệu sai, thiếu quyền thành viên và giả mã phòng', async t => {
  const connect = await launch(t)
  const a = await connect()
  const b = await connect('b')
  for (const name of ['draw-step', 'chat-message', 'clear-board', 'request-board']) {
    const data = { ...pen, roomId: 'b', message: 'Xin chào' }
    assert.equal((await a.send(name, data)).ok, false)
  }
  assert.equal((await a.send('join-room', { roomId: 'b', userName: '  ' })).ok, false)
  await a.join('a')
  for (const [name, data] of [
    ['draw-step', null], ['draw-step', { ...pen, x1: NaN }], ['draw-step', { ...pen, color: {} }],
    ['draw-step', { ...pen, roomId: 'b' }], ['chat-message', { roomId: 'b', message: 'Xin chào' }],
    ['clear-board', null], ['clear-board', { roomId: 'b' }], ['request-board', { roomId: 'b' }],
  ]) {
    const result = await a.send(name, data)
    assert.equal(result.ok, false)
    assert.ok(result.error)
  }
  await b.send('request-board', {})
  for (const client of [a, b]) {
    assert.deepEqual(client.steps, [])
    assert.deepEqual(client.clears, [])
    assert.deepEqual(client.messages, [])
  }
})

test('TC27 – Nét thuộc phiên cũ đến cùng lúc hoặc sau khi xóa không làm bẩn bảng mới', async t => {
  const connect = await launch(t)
  const a = await connect('a')
  const b = await connect('a')
  const { epoch } = a.snapshots[0]
  const [cleared] = await Promise.all([
    a.send('clear-board', { epoch }),
    b.send('draw-step', { ...pen, epoch }),
  ])
  assert.ok(cleared.ok)
  assert.equal((await b.send('draw-step', { ...pen, epoch })).ok, false)
  assert.equal((await b.send('clear-board', { epoch })).ok, false)
  const incoming = await connect('a')
  assert.deepEqual(incoming.snapshots[0].strokes, [])
  const current = incoming.snapshots[0].epoch
  assert.ok((await incoming.send('draw-step', { ...pen, epoch: current })).ok)
  assert.equal(incoming.steps[0].seq, 1)
})

test('TC28 – Đồng bộ giữa lúc vẽ không lặp hoặc mất bước', async t => {
  const connect = await launch(t)
  const a = await connect('a')
  const b = await connect()
  const draw = index => a.send('draw-step', { ...pen, clientStepId: index })
  await draw(0)
  const [, snapshot] = await Promise.all([
    Promise.all(Array.from({ length: 50 }, (_, i) => draw(i + 1))),
    b.join('a'),
  ])
  await draw(51)
  assert.ok((await b.send('request-board', { roomId: 'a' })).ok)
  assert.equal(a.steps.length, 52)
  assert.deepEqual([...snapshot.strokes, ...b.steps], a.steps)
  assert.deepEqual(b.snapshots.at(-1).strokes, a.steps)
})
