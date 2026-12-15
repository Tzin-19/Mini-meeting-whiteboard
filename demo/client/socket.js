import { io } from 'socket.io-client'

// Kết nối sau khi trình nghe của cả hai module đã sẵn sàng.
export const socket = io(import.meta.env.VITE_SOCKET_URL || undefined, { autoConnect: false })
