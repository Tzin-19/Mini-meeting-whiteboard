import { useRef } from 'react'
import { Download, Eraser, Pencil, Trash2 } from 'lucide-react'
import ColorPicker from './ColorPicker.jsx'
import BrushSizePicker from './BrushSizePicker.jsx'

export default function WhiteboardToolbar({
  tool, setTool, color, selectColor, size, setSize, clear, download, ready,
}) {
  const dialog = useRef(null)
  return (
    <div className="wb-toolbar" role="group" aria-label="Công cụ bảng vẽ">
      <div className="wb-tools">
        <button type="button" className="wb-button" aria-label="Bút vẽ" data-tip="Bút vẽ"
          aria-pressed={tool === 'pen'} onClick={() => setTool('pen')}>
          <Pencil size={19} />
        </button>
        <button type="button" className="wb-button" aria-label="Tẩy" data-tip="Tẩy"
          aria-pressed={tool === 'eraser'} onClick={() => setTool('eraser')}>
          <Eraser size={19} />
        </button>
      </div>
      <span className="wb-divider" />
      <ColorPicker color={color} selectColor={selectColor} />
      <span className="wb-divider" />
      <BrushSizePicker size={size} setSize={setSize} />
      <span className="wb-divider" />
      <div className="wb-tools">
        <button type="button" className="wb-button wb-trash" aria-label="Xóa bảng"
          data-tip="Xóa bảng" disabled={!ready} onClick={() => dialog.current.showModal()}>
          <Trash2 size={19} />
        </button>
        <button type="button" className="wb-button" aria-label="Tải ảnh PNG"
          data-tip="Tải ảnh PNG" onClick={download}>
          <Download size={19} />
        </button>
      </div>
      <dialog ref={dialog} className="wb-dialog" aria-label="Xác nhận xóa bảng">
        <h2>Xóa toàn bộ bảng?</h2>
        <p>Mọi người trong phòng sẽ mất tất cả nét vẽ. Bạn không thể hoàn tác thao tác này.</p>
        <div className="wb-actions">
          <button type="button" onClick={() => dialog.current.close()}>Hủy</button>
          <button type="button" className="wb-danger" disabled={!ready}
            onClick={() => { dialog.current.close(); clear() }}>
            Xóa tất cả
          </button>
        </div>
      </dialog>
    </div>
  )
}
