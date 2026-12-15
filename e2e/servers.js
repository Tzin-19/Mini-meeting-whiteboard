import { once } from 'node:events'
import { createServer } from 'vite'
import { createDemoServer } from '../demo/server.js'

// Chạy trong cùng tiến trình để đóng cả hai máy chủ khi kết thúc trên Windows.
export default async function setup() {
  const backend = createDemoServer().listen(0, '127.0.0.1')
  await once(backend, 'listening')
  process.env.PORT = String(backend.address().port)
  process.env.VITE_SOCKET_URL = ''
  const vite = await createServer({ server: { port: 5176 } })
  await vite.listen()
  return async () => {
    await vite.close()
    backend.close()
  }
}
