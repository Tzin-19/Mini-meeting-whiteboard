import { useEffect, useRef, useState } from 'react'

export const MAX_MESSAGE_LENGTH = 2000

// ChatSidebar tạo phiên mới với key={roomId} mỗi khi chuyển phòng.
export function useChat({ socket, roomId, currentUser, isOpen, connected = true }) {
  const [online, setOnline] = useState(socket.connected)
  const [messages, setMessages] = useState([])
  const [unread, setUnread] = useState(0)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const seen = useRef(new Set())
  const pending = useRef(null)
  const myId = currentUser?.id
  const ready = connected && online

  function confirmSent() {
    pending.current = null
    setDraft('')
    setError('')
    setSending(false)
  }

  useEffect(() => {
    const updateStatus = () => setOnline(socket.connected)
    updateStatus()
    setSending(false)
    socket.on('connect', updateStatus)
    socket.on('disconnect', updateStatus)
    return () => {
      socket.off('connect', updateStatus)
      socket.off('disconnect', updateStatus)
      pending.current = null
    }
  }, [socket])

  useEffect(() => {
    if (isOpen) setUnread(0)

    function receive(data) {
      if (data.roomId !== roomId || seen.current.has(data.id)) return
      seen.current.add(data.id)

      // Lưu quyền sở hữu lúc nhận vì socket.id có thể đổi sau khi kết nối lại.
      const own = data.senderId === myId || data.senderId === socket.id
      const entry = { ...data, own }
      setMessages((previous) => [...previous, entry])
      if (!isOpen && !own) setUnread((count) => count + 1)
      if (own && pending.current?.message === data.message) confirmSent()
    }

    socket.on('chat-message', receive)
    return () => socket.off('chat-message', receive)
  }, [socket, roomId, myId, isOpen])

  function editDraft(value) {
    setDraft(value)
    setError('')
  }

  function send() {
    const message = draft.trim()
    if (!message || pending.current || !ready || !socket.connected) return
    if (draft.length > MAX_MESSAGE_LENGTH) {
      setError('Tin nhắn dài quá 2.000 ký tự.')
      return
    }

    const packet = { roomId, message }
    pending.current = packet
    setSending(true)
    setError('')
    // Chỉ đưa tin do máy chủ phát vào danh sách. Không tự gửi lại khi mất ACK.
    socket.timeout(6000).emit('chat-message', packet, (timeout, result) => {
      if (pending.current !== packet) return
      if (result?.ok) {
        confirmSent()
        return
      }
      pending.current = null
      setSending(false)
      setError(timeout
        ? 'Chưa nhận được xác nhận. Hãy kiểm tra cuộc trò chuyện trước khi gửi lại.'
        : result?.error || 'Chưa gửi được tin nhắn.')
    })
  }

  return { messages, unread, ready, draft, editDraft, send, sending, error }
}
