# Ghép vào phần phòng họp của Hoài Trinh

## 1. Dùng lại máy chủ và kết nối hiện có

Bản đầy đủ dùng máy chủ Socket.IO và bộ quản lý thành viên của phòng họp. Chỉ chạy `demo/server.js` khi chưa có máy chủ này. Các module nghiệp vụ không tự đăng ký `join-room`, `leave-room` hay `disconnect`.

Ví dụ dưới đây giả sử tệp ghép nối nằm ngay trong `backend/src`. Tạo kho dùng chung một lần cho toàn bộ máy chủ.

```js
import { createWhiteboardStore } from './rooms/whiteboardStore.js'
import { registerWhiteboardHandlers, syncBoard } from './sockets/whiteboardSocket.js'
import { registerChatHandlers } from './sockets/chatSocket.js'

const boards = createWhiteboardStore()
const roomContext = {
  boards,
  getMember: socket => socket.data.member,
}

export function registerCollaboration(io, socket) {
  registerWhiteboardHandlers(io, socket, roomContext)
  registerChatHandlers(io, socket, roomContext)
}

export function afterJoin(socket, member) {
  socket.data.member = member
  return syncBoard(socket, roomContext)
}

export function afterRoomDestroyed(roomId) {
  boards.removeBoard(roomId)
}
```

- Gọi `registerCollaboration(io, socket)` đúng một lần trong `io.on('connection', …)` hiện có. Khi người dùng đổi phòng, giữ các handler này và cập nhật thành viên.
- `getMember` là hàm đồng bộ. Nếu hệ thống đã có Map thành viên, trả thành viên từ Map thay vì lưu thêm một bản. Cần trả `undefined` hoặc `null` cho socket đã rời phòng.
- Trong handler vào phòng, kiểm tra quyền và xử lý phòng cũ trước. Dùng đúng tên kênh Socket.IO mà phần phòng họp đã chọn. Có thể bỏ `channel` nếu kênh trùng `roomId`. Tên hiển thị lấy từ hồ sơ đã xác nhận. `userId` dùng `socket.id` để đối chiếu nét đang chờ.

Ví dụ đoạn cuối handler sau khi đã kiểm tra quyền, có sẵn `roomId`, `channel`, `userName` và callback `ack`:

```js
await socket.join(channel)
const member = { roomId, channel, userName, userId: socket.id }
if (!afterJoin(socket, member)) {
  socket.data.member = null
  await socket.leave(channel)
  // Nếu dùng Map, cũng hoàn tác đăng ký thành viên trong Map tại đây.
  return ack?.({ ok: false, error: 'Hết chỗ lưu bảng vẽ.' })
}
ack?.({ ok: true, userId: socket.id })
```

Khi rời phòng, xóa thành viên và rời kênh bằng logic đang có. Khi mất kết nối, Socket.IO tự rời kênh. Gọi `afterRoomDestroyed(roomId)` **chỉ khi phòng thực sự bị hủy**. Nếu hệ thống hỗ trợ chờ người dùng kết nối lại, giữ bảng trong thời gian chờ. Demo dùng adapter một tiến trình và hủy ngay khi kênh trống.

## 2. Ghép vào MeetingRoom

Dùng React, Tailwind CSS 4, Lucide React và socket.io-client. Giữ import CSS trong `Whiteboard.jsx` và bảo đảm Tailwind quét `frontend/src`. Nếu stylesheet đặt tại `demo/client/style.css`, dòng `@source "../../frontend/src";` đã thực hiện việc này. Bản chung có thể đặt stylesheet trong `frontend/src`.

Ví dụ tệp trong `frontend/src/components`:

```jsx
import { useState } from 'react'
import Whiteboard from './Whiteboard/Whiteboard'
import ChatSidebar from './Chat/ChatSidebar'

export default function Collaboration({ socket, roomId, currentUser, joined }) {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  return (
    <div className="flex h-full min-h-0 flex-col">
      <button aria-expanded={open} onClick={() => setOpen(value => !value)}>
        Trò chuyện {!open && unread > 0 && '(' + unread + ')'}
      </button>
      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1">
          <Whiteboard key={roomId} socket={socket} roomId={roomId} />
        </main>
        <ChatSidebar
          socket={socket} roomId={roomId} currentUser={currentUser}
          isOpen={open} onClose={() => setOpen(false)}
          onUnreadChange={setUnread} connected={joined}
        />
      </div>
    </div>
  )
}
```

1. Đặt vùng này trong khung có chiều cao xác định. Truyền socket dùng chung ngay từ đầu. `currentUser` có dạng `{id: socket.id, name: userName}`. Cập nhật id khi kết nối lại.
2. Gắn cả hai component **trước khi gửi join-room**. Dùng effect của cha như `demo/client/main.jsx`. Chỉ bật `joined` sau khi máy chủ xác nhận. Nếu Lobby đã vào phòng trước, gọi `socket.emit('request-board', {roomId})` sau khi gắn bảng để nhận lại bản đồng bộ. Không gọi mỗi lần render.
3. Đóng chat bằng `isOpen`, giữ component trong cây để đếm tin chưa đọc. Trường hợp tạm ẩn bảng khi xem video, nên giữ component trong cây để tiếp tục nhận sự kiện. Nếu gỡ và gắn lại, xin lại lịch sử như bước 2.
4. Khi mất mạng, đặt `joined=false`. Trong trình nghe `connect` của ứng dụng, tham gia lại đúng phòng và chạy lại `syncBoard` phía máy chủ. Mỗi lần chỉ đăng ký một trình nghe. Chỉ tầng quản lý phòng được ngắt socket dùng chung.
5. Đổi phòng bằng cách xử lý rời kênh cũ trước, cập nhật `roomId`, rồi chạy quy trình vào phòng mới. Đảm bảo người được phép tham gia mới nhận dữ liệu.

## 3. Bỏ môi trường demo

- Dùng entry, cấu hình Vite và máy chủ chung của nhóm. Chuyển proxy `/socket.io` sang cấu hình chung hoặc kết nối thẳng máy chủ đã cấu hình CORS. Khi dùng proxy phải hỗ trợ nâng cấp WebSocket (`ws: true`).
- Các module `frontend/src` và `backend/src` không import `demo`. Giữ demo làm môi trường kiểm thử riêng nếu muốn tiếp tục dùng nguyên bộ test.
- Trước khi xóa hẳn `demo`, thay `createDemoServer` trong `test/server.test.js` và `e2e/servers.js` bằng fixture của server chung, rồi sửa `e2e/helpers.js` theo Lobby. Bài kiểm tra đếm listener dùng module `/socket.js` của demo, cần đổi đường dẫn sang service chung. Điều chỉnh `vite.config.js`, script npm và ESLint nếu đổi thư mục gốc.
- Kiểm tra lại hai phòng khác mã, hai người trùng tên, reconnect, chuyển phòng và xóa bảng trong lúc người khác vẽ. Chạy lại toàn bộ [bộ kiểm thử](TEST_REPORT.md) trước khi ghép nhánh.
