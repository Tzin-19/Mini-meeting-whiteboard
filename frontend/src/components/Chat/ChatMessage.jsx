import { memo } from 'react'
import { formatTime } from '../../utils/timeUtils'

function ChatMessage({ entry }) {
  const { own, senderName, timestamp, message } = entry
  const initial = Array.from(senderName.trim())[0]?.toLocaleUpperCase('vi')
  const bubble = own
    ? 'rounded-tr-sm bg-blue-600 text-white'
    : 'rounded-tl-sm bg-slate-100 text-slate-900'

  return (
    <article
      data-own={own}
      className={`flex items-start gap-2.5 ${own ? 'flex-row-reverse' : ''}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
          own ? 'bg-blue-100 text-blue-800' : 'bg-teal-100 text-teal-800'
        }`}
      >
        {initial}
      </span>
      <div className={`flex min-w-0 max-w-[82%] flex-col gap-1 ${own ? 'items-end' : 'items-start'}`}>
        <div className="flex max-w-full items-baseline gap-1.5">
          <span className="truncate text-xs font-semibold text-slate-700" title={senderName}>
            {senderName}{own && ' (bạn)'}
          </span>
          <time className="text-[11px] text-slate-500" dateTime={new Date(timestamp).toISOString()}>
            {formatTime(timestamp)}
          </time>
        </div>
        <p
          dir="auto"
          className={`max-w-full rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] ${bubble}`}
        >
          {message}
        </p>
      </div>
    </article>
  )
}

export default memo(ChatMessage)
