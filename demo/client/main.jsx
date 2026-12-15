import { StrictMode, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { socket } from './socket.js'
import { Check, Copy, LogOut, MessageCircle } from 'lucide-react'
import Whiteboard from '../../frontend/src/components/Whiteboard/Whiteboard'
import ChatSidebar from '../../frontend/src/components/Chat/ChatSidebar'
import Entry, { Brand } from './Entry'
import './style.css'

function RoomCode({ roomId }) {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(roomId)
      setFeedback('Đã sao chép')
    } catch {
      setFeedback('Không thể sao chép')
    }
  }

  return (
    <button onClick={copy} title={roomId} aria-label="Sao chép mã phòng"
      className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
      <span aria-live="polite" className="truncate">{feedback || roomId}</span>
      {feedback === 'Đã sao chép' ? <Check size={15} /> : <Copy size={15} className="shrink-0" />}
    </button>
  )
}

function Workspace({ room, onLeave }) {
  const [status, setStatus] = useState('Đang kết nối…')
  const [isOpen, setOpen] = useState(() => window.innerWidth >= 900)
  const [unread, setUnread] = useState(0)
  const { userName, roomId } = room
  const joined = !status
  const currentUser = { id: socket.id, name: userName }

  // Gắn trình nghe của bảng và chat trước khi yêu cầu máy chủ gửi lịch sử.
  useEffect(() => {
    let active = true
    function join() {
      const connection = socket.id
      socket.timeout(8000).emit('join-room', room, (err, result) => {
        if (!active || !socket.connected || connection !== socket.id) return
        if (err || !result?.ok) onLeave(result?.error || 'Không thể vào phòng. Hãy thử lại.')
        else setStatus('')
      })
    }
    const reconnecting = () => setStatus('Đang kết nối lại…')
    socket.on('connect', join)
    socket.on('connect_error', reconnecting)
    socket.on('disconnect', reconnecting)
    socket.connect()
    return () => {
      active = false
      socket.off('connect', join)
      socket.off('connect_error', reconnecting)
      socket.off('disconnect', reconnecting)
      if (socket.connected) socket.emit('leave-room', {})
      socket.disconnect()
    }
  }, [room, onLeave])

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-[68px] shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-6 [@media(max-height:500px)]:h-12">
        <Brand />
        <div className="hidden h-6 border-l border-slate-200 sm:block" />
        <RoomCode roomId={roomId} />
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <span role="status" title={status || 'Đã kết nối'} className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className={joined ? 'size-2 rounded-full bg-emerald-500' : 'size-2 animate-pulse rounded-full bg-amber-500'} />
            <span className="max-lg:sr-only">{status || 'Đã kết nối'}</span>
          </span>
          <span title={userName} className="hidden size-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 sm:flex">
            {Array.from(userName)[0].toLocaleUpperCase('vi')}
          </span>
          <button aria-expanded={isOpen} aria-label="Trò chuyện" title="Trò chuyện"
            onClick={() => setOpen(!isOpen)}
            className="relative flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 aria-expanded:border-blue-100 aria-expanded:bg-blue-50 aria-expanded:text-blue-700 sm:px-4">
            <MessageCircle size={19} /><span className="hidden md:block">Trò chuyện</span>
            {unread > 0 && !isOpen && <span role="status" className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-red-600 px-1 text-xs leading-5 text-white">{unread}</span>}
          </button>
          <button aria-label="Rời phòng" title="Rời phòng" onClick={() => onLeave('')}
            className="grid size-10 place-items-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100">
            <LogOut size={19} />
          </button>
        </div>
      </header>
      {status && <p className="bg-amber-50 p-2 text-center text-sm text-amber-900">{status} Nếu phải chờ lâu, hãy kiểm tra máy chủ và mạng.</p>}
      <div className="flex min-h-0 flex-1">
        <main className="dot-grid min-w-0 flex-1">
          <Whiteboard {...{ socket, roomId, currentUser }} />
        </main>
        <ChatSidebar {...{ socket, roomId, currentUser, isOpen }}
          connected={joined} onClose={() => setOpen(false)} onUnreadChange={setUnread} />
      </div>
    </div>
  )
}

function App() {
  const [room, setRoom] = useState(null)
  const [inRoom, setInRoom] = useState(false)
  const [error, setError] = useState('')
  const leave = useCallback((message) => {
    setError(message)
    setInRoom(false)
  }, [])
  function join(data) {
    setRoom(data)
    setInRoom(true)
  }
  return inRoom
    ? <Workspace room={room} onLeave={leave} />
    : <Entry onJoin={join} lastRoom={room} error={error} />
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
