import { useRef, useState } from 'react'
import { Check } from 'lucide-react'

const colors = ['#0F172A', '#2563EB', '#EF4444', '#F59E0B', '#16A34A', '#9333EA']

export default function ColorPicker({ color, selectColor }) {
  const dialog = useRef(null)
  const [draft, setDraft] = useState(color)
  const hex = draft.startsWith('#') ? draft : '#' + draft
  const valid = /^#[0-9a-f]{6}$/i.test(hex)
  const custom = !colors.includes(color)

  function apply(event) {
    event.preventDefault()
    if (!valid) return
    selectColor(hex.toUpperCase())
    dialog.current.close()
  }

  return (
    <div className="wb-colors">
      {colors.map(value => (
        <button key={value} type="button" className="wb-color" style={{ '--ink': value }}
          aria-label={`Màu ${value}`} data-tip={value}
          aria-pressed={value === color} onClick={() => selectColor(value)}>
          {value === color && <Check size={15} strokeWidth={3} />}
        </button>
      ))}
      <button type="button" className="wb-color wb-custom" aria-label="Màu tùy chỉnh"
        data-tip={custom ? color : 'Màu tùy chỉnh'} aria-pressed={custom}
        style={{ '--ink': color }} onClick={() => { setDraft(color); dialog.current.showModal() }}>
        <span />
      </button>
      <dialog ref={dialog} className="wb-dialog" aria-label="Chọn màu tùy chỉnh">
        <form onSubmit={apply}>
          <h2>Màu tùy chỉnh</h2>
          <p>Chọn màu hoặc nhập mã HEX gồm 6 ký tự.</p>
          <div className="wb-hex">
            <input type="color" aria-label="Bảng màu" value={valid ? hex : color}
              onChange={event => setDraft(event.target.value.toUpperCase())} />
            <input type="text" aria-label="Mã màu HEX" spellCheck="false" value={draft}
              aria-invalid={!valid} maxLength={7} onChange={event => setDraft(event.target.value)} />
          </div>
          <div className="wb-actions">
            <button type="button" onClick={() => dialog.current.close()}>Hủy</button>
            <button type="submit" className="wb-apply" disabled={!valid}>Chọn màu</button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
