import { X } from 'lucide-react'
import { useWhiteboard } from '../../hooks/useWhiteboard.js'
import WhiteboardToolbar from './WhiteboardToolbar.jsx'
import './whiteboard.css'

export default function Whiteboard({ socket, roomId }) {
  const { canvasRef, controls, pointerEvents, ready, error, dismissError } = useWhiteboard(socket, roomId)
  return (
    <section className="wb" aria-label="Bảng vẽ cộng tác">
      <WhiteboardToolbar {...controls} ready={ready} />
      <div className="wb-paper">
        <canvas
          ref={canvasRef} aria-label="Bảng vẽ" aria-busy={!ready}
          data-tool={controls.tool} {...pointerEvents}
        >
          Trình duyệt của bạn cần hỗ trợ Canvas để sử dụng bảng vẽ.
        </canvas>
      </div>
      {error && (
        <div className="wb-alert" role="alert">
          {error}
          <button type="button" aria-label="Đóng thông báo" onClick={dismissError}><X size={16} /></button>
        </div>
      )}
    </section>
  )
}
