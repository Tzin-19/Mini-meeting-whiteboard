# Mini Meeting & Whiteboard

Nền tảng họp trực tuyến & Bảng vẽ cộng tác thời gian thực sử dụng **Node.js + Socket.io (WebSocket)**, **WebRTC** và **React + Tailwind CSS**.

---

## Cấu trúc thư mục dự án

```text
Mini-Meeting-Whiteboard/
├── backend/                  # Máy chủ Node.js + Express + Socket.io
│   └── src/
│       ├── rooms/            # Quản lý phòng họp & trạng thái bảng vẽ
│       ├── sockets/          # Xử lý sự kiện WebSocket / WebRTC Signaling
│       └── utils/            # Các hàm tiện ích dùng chung
├── frontend/                 # Giao diện React + Vite + Tailwind CSS
│   └── src/
│       ├── components/       # Các component UI (Lobby, MeetingRoom, VideoGrid, Whiteboard, ChatSidebar)
│       ├── hooks/            # Custom hooks (useWebRTC, ...)
│       ├── services/         # Cấu hình kết nối Socket.io client
│       └── utils/            # Các hàm hỗ trợ (tọa độ Canvas, định dạng thời gian, ...)
├── PHAN_CONG_NHIEM_VU.md     # Chi tiết phân công nhiệm vụ 2 thành viên
├── .gitignore
└── README.md
```

---

## Phân công nhiệm vụ (Mỗi thành viên làm cả Backend & Frontend)

Mỗi thành viên phụ trách trọn vẹn một mảng tính năng từ Backend đến Frontend để hiểu rõ luồng dữ liệu đầu-cuối:

### Thành viên 1: Phòng họp & Truyền tải Video/Audio (Fullstack)
- **Backend (`backend/src/rooms/`, `backend/src/sockets/`):**
  - Khởi tạo server Node.js + Socket.io, cấu hình CORS và health check.
  - Quản lý vòng đời phòng họp: tạo phòng, `join-room`, `leave-room`, xử lý `disconnect`.
  - Xây dựng WebRTC Signaling Server: chuyển tiếp `webrtc-offer`, `webrtc-answer`, `ice-candidate` và `media-state` (bật/tắt mic, cam).
- **Frontend (`frontend/src/services/`, `frontend/src/hooks/`, `frontend/src/components/`):**
  - Màn hình sảnh (`Lobby`): nhập tên, tạo hoặc nhập mã phòng.
  - Giao diện khung phòng họp (`MeetingRoom`) và thanh điều khiển (Mic, Camera, Chia sẻ màn hình, Rời phòng).
  - Quản lý kết nối WebRTC (`useWebRTC`) và hiển thị lưới video nhiều người (`VideoGrid`).

### Thành viên 2: Bảng vẽ cộng tác & Chat thời gian thực (Fullstack)
- **Backend (`backend/src/rooms/`, `backend/src/sockets/`):**
  - Nhận và broadcast tọa độ nét vẽ theo thời gian thực (`draw-step`, `clear-board`).
  - Lưu trữ lịch sử nét vẽ theo từng phòng và gửi lại (`sync-board`) khi có người mới tham gia.
  - Xử lý sự kiện tin nhắn theo phòng (`chat-message`) kèm thông tin người gửi và thời gian.
- **Frontend (`frontend/src/components/`, `frontend/src/utils/`):**
  - Xây dựng bảng vẽ HTML5 Canvas mượt mà (`Whiteboard`) với Pointer Events và tọa độ chuẩn hóa `0..1`.
  - Thanh công cụ bảng vẽ: bút, tẩy, chọn màu, độ dày nét, xóa bảng, xuất ảnh PNG.
  - Khung Chat bên cạnh (`ChatSidebar`): hiển thị tin nhắn real-time, tự động cuộn và phân biệt tin nhắn của mình/người khác.

---

## Quy ước sự kiện WebSocket chung

| Sự kiện | Hướng | Dữ liệu chính | Người phụ trách |
| :--- | :--- | :--- | :--- |
| `join-room` / `leave-room` | Client -> Server | `{ roomId, userName }` | Thành viên 1 |
| `room-peers` / `user-joined` / `user-left` | Server -> Client | `{ userId, userName, peers }` | Thành viên 1 |
| `webrtc-offer` / `webrtc-answer` / `ice-candidate` | Client <-> Server | `{ targetId, sdp / candidate }` | Thành viên 1 |
| `media-state` | Client <-> Server | `{ audio, video }` | Thành viên 1 |
| `draw-step` / `clear-board` | Client <-> Server | `{ x0, y0, x1, y1, color, size, tool }` | Thành viên 2 |
| `sync-board` | Server -> Client | `{ strokes: [...] }` | Thành viên 2 |
| `chat-message` | Client <-> Server | `{ senderName, message, timestamp }` | Thành viên 2 |
