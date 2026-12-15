import { ArrowRight, Hash, UserRound } from 'lucide-react'
import Sketch from './Sketch'
import mark from './mark.svg'

export function Brand() {
  return (
    <div className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-lg">
      <img src={mark} className="size-9" alt="" />
      <span className="max-sm:hidden">Mini Meeting</span>
    </div>
  )
}

export default function Entry({ onJoin, lastRoom, error }) {
  function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const roomId = data.get('roomId').trim()
    const userName = data.get('userName').trim()
    if (userName && roomId) onJoin({ userName, roomId })
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4 sm:p-8">
      <div className="grid w-full max-w-[940px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_60px_-25px_#94a3b880] md:grid-cols-[1.08fr_1fr]">
        <section className="p-6 sm:p-12 lg:p-14">
          <div className="flex items-center gap-2"><Brand /><b className="sm:hidden">Mini Meeting</b></div>
          <h1 className="mt-10 text-3xl font-bold tracking-tight sm:text-4xl">Bảng vẽ chung</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            Dùng cùng mã phòng để vẽ và trò chuyện với mọi người theo thời gian thực.
          </p>
          <form onSubmit={submit} className="mt-7 grid gap-5">
            {[
              ['userName', 'Tên của bạn', 'Nhập tên hiển thị', UserRound, 50],
              ['roomId', 'Mã phòng', 'Nhập mã mới hoặc mã đã có', Hash, 64],
            ].map(([name, label, hint, Icon, limit]) => (
              <label key={name} className="text-sm font-semibold">
                {label}
                <span className="relative mt-2 block">
                  <Icon size={18} aria-hidden className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required name={name} defaultValue={lastRoom?.[name]} maxLength={limit}
                    pattern=".*\S.*" title="Hãy nhập ít nhất một ký tự khác khoảng trắng."
                    placeholder={hint} autoComplete="off"
                    className="h-12 w-full rounded-xl border border-slate-300 pr-4 pl-11 text-base font-normal placeholder:text-sm focus:border-blue-500"
                  />
                </span>
              </label>
            ))}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button className="mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 font-semibold text-white shadow-sm transition hover:bg-blue-700">
              Vào phòng <ArrowRight size={18} />
            </button>
          </form>
        </section>
        <Sketch />
      </div>
    </main>
  )
}
