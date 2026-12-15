import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, MessageCircle, X } from 'lucide-react'
import { useChat } from '../../hooks/useChat'
import ChatInput from './ChatInput'
import ChatMessage from './ChatMessage'

function EmptyChat() {
  return (
    <div className="m-auto flex max-w-56 flex-col items-center text-center">
      <svg viewBox="0 0 120 96" aria-hidden="true" className="mb-4 w-28">
        <circle fill="#eff6ff" cx="60" cy="48" r="45" />
        <path fill="#bfdbfe" d="M41 30q0-12 13-12h34q13 0 13 12v16q0 10-10 12v11L77 58H54q-13 0-13-12Z" />
        <path fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" d="M61 31h25m-12 9h12" />
        <path fill="#2563eb" stroke="#eff6ff" strokeWidth="3" strokeLinejoin="round" d="M19 47q0-13 13-13h33q13 0 13 13v15q0 12-13 12H46L30 85V74Q19 73 19 62Z" />
        <g fill="white">
          <circle cx="37" cy="54" r="3" />
          <circle cx="49" cy="54" r="3" />
          <circle cx="61" cy="54" r="3" />
        </g>
        <path stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" d="M18 17h9m-4.5-4.5v9m75 57h6m-3-3v6" />
        <circle fill="#93c5fd" cx="109" cy="31" r="2.5" />
        <circle fill="#93c5fd" cx="8" cy="69" r="2.5" />
      </svg>
      <p className="font-semibold text-slate-800">Chưa có tin nhắn</p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">Gửi lời chào đầu tiên đến mọi người trong phòng.</p>
    </div>
  )
}

const ChatLog = memo(function ChatLog({ messages }) {
  const log = useRef(null)
  const [readingUntil, setReadingUntil] = useState(null)
  const latest = messages.at(-1)?.id

  // Ghi lại tin cuối ở thời điểm cuộn lên, để tin mới không kéo người đọc xuống.
  function handleScroll() {
    const { scrollHeight, scrollTop, clientHeight } = log.current
    const nearBottom = scrollHeight - scrollTop - clientHeight <= 32
    setReadingUntil((id) => nearBottom ? null : id ?? latest)
  }

  useLayoutEffect(() => {
    if (readingUntil != null) return
    const element = log.current
    const scrollToEnd = () => { element.scrollTop = element.scrollHeight }
    scrollToEnd()
    const observer = new ResizeObserver(scrollToEnd)
    observer.observe(element)
    return () => observer.disconnect()
  }, [latest, readingUntil])

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={log}
        role="log"
        aria-label="Tin nhắn trong phòng"
        onScroll={handleScroll}
        className="flex h-full flex-col gap-4 overflow-y-auto overscroll-contain p-4 [scrollbar-width:thin]"
      >
        {messages.length
          ? messages.map((entry) => <ChatMessage key={entry.id} entry={entry} />)
          : <EmptyChat />}
      </div>
      {readingUntil != null && readingUntil !== latest && (
        <button
          type="button"
          aria-label="Xem tin nhắn mới"
          onClick={() => setReadingUntil(null)}
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-blue-100 bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap text-blue-700 shadow-md hover:bg-blue-50 focus-visible:outline-blue-600"
        >
          <ArrowDown size={14} aria-hidden /> Tin nhắn mới
        </button>
      )}
    </div>
  )
})

function SidebarFrame({ onClose, children }) {
  const dialog = useRef(null)
  const [query] = useState(() => window.matchMedia('(width < 900px)'))
  const [mobile, setMobile] = useState(query.matches)

  useEffect(() => {
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [query])

  // Dialog gốc giữ focus trong ngăn trò chuyện và trả lại khi đóng.
  useLayoutEffect(() => {
    if (!mobile) return
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [mobile])

  if (mobile) {
    return (
      <dialog
        ref={dialog}
        aria-label="Trò chuyện"
        className="fixed inset-0 m-0 ml-auto h-dvh max-h-none w-[min(92vw,360px)] max-w-none bg-white p-0 shadow-2xl backdrop:bg-slate-950/30"
        onCancel={onClose}
        onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
      >
        {children}
      </dialog>
    )
  }

  return (
    <aside
      aria-label="Trò chuyện"
      className="h-full w-[340px] shrink-0 border-l border-slate-200 bg-white"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) onClose()
      }}
    >
      {children}
    </aside>
  )
}

function RoomChat({ onClose, onUnreadChange, ...props }) {
  const { messages, unread, ...composer } = useChat(props)
  useEffect(() => {
    onUnreadChange?.(unread)
  }, [onUnreadChange, unread])

  if (!props.isOpen) return null
  return (
    <SidebarFrame onClose={onClose}>
      <div className="flex h-full flex-col text-slate-900">
        <header className="flex h-16 shrink-0 items-center gap-2.5 border-b border-slate-100 pr-3 pl-5">
          <MessageCircle aria-hidden className="text-blue-600" size={21} />
          <h2 className="flex-1 font-semibold">Trò chuyện</h2>
          <button
            type="button"
            title="Đóng trò chuyện"
            aria-label="Đóng trò chuyện"
            onClick={onClose}
            className="grid size-9 cursor-pointer place-items-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-blue-600"
          >
            <X size={18} aria-hidden />
          </button>
        </header>
        <ChatLog messages={messages} />
        <ChatInput {...composer} />
      </div>
    </SidebarFrame>
  )
}

export default function ChatSidebar(props) {
  return <RoomChat key={props.roomId} {...props} />
}
