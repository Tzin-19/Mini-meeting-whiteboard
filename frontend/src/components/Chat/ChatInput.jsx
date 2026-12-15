import { useRef } from 'react'
import { LoaderCircle, SendHorizontal } from 'lucide-react'
import { MAX_MESSAGE_LENGTH } from '../../hooks/useChat'

export default function ChatInput({ ready, draft, editDraft, send, sending, error }) {
  const input = useRef(null)
  const composing = useRef(false)
  const canSend = ready && !sending && !!draft.trim()

  function submit(event) {
    event.preventDefault()
    if (canSend) send()
    input.current.focus()
  }

  function handleKey(event) {
    if (event.key !== 'Enter' || event.shiftKey) return
    // Một số bộ gõ trả mã 229 khi Enter dùng để chốt dấu tiếng Việt.
    if (composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
    event.preventDefault()
    if (!event.repeat && canSend) send()
  }

  return (
    <form onSubmit={submit} className="shrink-0 border-t border-slate-100 p-4">
      {!ready && <p role="status" className="mb-2 text-xs text-slate-600">Đang chờ kết nối với phòng…</p>}
      {error && <p role="alert" className="mb-2 text-xs text-red-700">{error}</p>}
      <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-1.5 pr-1.5 pl-3.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
        <textarea
          ref={input}
          rows={1}
          className="max-h-[min(20dvh,120px)] min-w-0 flex-1 resize-none bg-transparent py-2 text-base leading-5 text-slate-900 outline-none [field-sizing:content] placeholder:text-slate-500 min-[900px]:text-sm"
          aria-label="Tin nhắn"
          placeholder="Nhập tin nhắn…"
          maxLength={MAX_MESSAGE_LENGTH}
          readOnly={sending}
          value={draft}
          onChange={(event) => editDraft(event.target.value)}
          onCompositionStart={() => { composing.current = true }}
          onCompositionEnd={() => { composing.current = false }}
          onBlur={() => { composing.current = false }}
          onKeyDown={handleKey}
        />
        <button
          type="submit"
          aria-label="Gửi tin nhắn"
          title="Gửi tin nhắn (Enter)"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:bg-blue-300"
          disabled={!canSend}
        >
          {sending
            ? <LoaderCircle size={18} aria-hidden className="motion-safe:animate-spin" />
            : <SendHorizontal size={18} aria-hidden />}
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-slate-500">
        <span className="max-[900px]:hidden">Shift + Enter để xuống dòng</span>
        {draft.length > 1800 && <span className="ml-auto">{draft.length} / {MAX_MESSAGE_LENGTH}</span>}
      </div>
    </form>
  )
}
