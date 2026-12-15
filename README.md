# Mini Meeting & Whiteboard

Nền tảng họp trực tuyến & Bảng vẽ cộng tác thời gian thực sử dụng **Node.js + Socket.io (WebSocket)**, **WebRTC** và **React + Tailwind CSS**.

---

## Khi tải code từ Git về: Ai làm ở đâu?

Ngay khi `git clone` dự án về, bạn nhìn theo sơ đồ thư mục dưới đây để biết **chỗ làm chung** và **chỗ của từng thành viên**:

```text
Mini-Meeting-Whiteboard/
├── backend/                          # Máy chủ Node.js + Express + Socket.io
│   └── src/
│       ├── server.js                 # [Làm chung] Khởi tạo Express, HTTP Server, Socket.io & CORS
│       ├── rooms/                    # Quản lý dữ liệu phòng họp & bảng vẽ
│       │   ├── roomManager.js        # [Làm chung] Khung Map quản lý phòng
│       │   ├── peerStore.js          # [Thành viên 1] Danh sách thành viên & trạng thái Mic/Cam
│       │   └── boardStore.js         # [Thành viên 2] Lưu lịch sử nét vẽ (sync-board)
│       ├── sockets/                  # Xử lý sự kiện WebSocket
│       │   ├── index.js              # [Làm chung] Đăng ký kết nối socket
│       │   ├── meetingSocket.js      # [Thành viên 1] join/leave room & WebRTC Signaling
│       │   └── whiteboardSocket.js   # [Thành viên 2] draw-step, clear-board & chat-message
│       └── utils/                    # [Làm chung] Hàm tiện ích backend
├── frontend/                         # Giao diện React + Vite + Tailwind CSS
│   └── src/
│       ├── App.jsx                   # [Làm chung] Điều hướng Lobby <-> MeetingRoom
│       ├── services/
│       │   └── socket.js             # [Làm chung] Kết nối Socket.io client
│       ├── hooks/
│       │   └── useWebRTC.js          # [Thành viên 1] Luồng Media & RTCPeerConnection
│       ├── components/
│       │   ├── MeetingRoom.jsx       # [Làm chung] Layout phòng họp ghép Video + Canvas + Chat
│       │   ├── Lobby.jsx             # [Thành viên 1] Màn hình nhập tên & mã phòng
│       │   ├── VideoGrid.jsx         # [Thành viên 1] Lưới video nhiều người & nút Mic/Cam
│       │   ├── Whiteboard.jsx        # [Thành viên 2] Bảng vẽ HTML5 Canvas & thanh công cụ
│       │   └── ChatSidebar.jsx       # [Thành viên 2] Khung chat thời gian thực
│       └── utils/                    # [Làm chung] Hàm hỗ trợ (chuẩn hóa tọa độ, format giờ...)
├── PHAN_CONG_NHIEM_VU.md             # Chi tiết phân công & lộ trình 4 giai đoạn
├── .gitignore
└── README.md
```

---

## Hướng dẫn nhanh khi mới tải code từ Git

```bat
git clone https://github.com/Tzin-19/Mini-meeting-whiteboard.git
cd Mini-meeting-whiteboard
```

- **Nếu bạn là Thành viên 1 (Phòng họp & Video/Audio):**
  - Tạo nhánh: `git checkout -b feat/meeting-webrtc`
  - Làm ở các file gắn nhãn `[Thành viên 1]` và phối hợp các file `[Làm chung]`.
- **Nếu bạn là Thành viên 2 (Bảng vẽ & Chat):**
  - Tạo nhánh: `git checkout -b feat/whiteboard-chat`
  - Làm ở các file gắn nhãn `[Thành viên 2]` và phối hợp các file `[Làm chung]`.

*(Trước mỗi buổi code, nhớ chạy `git pull origin main` để cập nhật phần làm chung mới nhất).*

---

## Chi tiết công việc (Làm chung & Phụ trách riêng)

### 1. Phần làm chung (Thành viên 1 & Thành viên 2 cùng phối hợp)
- **Khởi tạo nền tảng dự án:** Dựng khung `backend/` (`server.js`, `rooms/roomManager.js`, `sockets/index.js`) và `frontend/` (`App.jsx`, `services/socket.js`).
- **Thống nhất quy ước giao tiếp:** Chốt danh sách sự kiện WebSocket và cấu trúc dữ liệu JSON giữa Client và Server.
- **Ghép nối giao diện tổng thể (`MeetingRoom.jsx`):** Cùng ghép `VideoGrid`, `Whiteboard` và `ChatSidebar` vào chung một layout phòng họp hoàn chỉnh.
- **Kiểm thử & GitHub:** Test đa người dùng, xử lý rớt mạng, review Pull Request cho nhau và merge vào `main`.

### 2. Phần phụ trách chính của từng thành viên (Fullstack 50/50)

#### Thành viên 1: Phòng họp & Truyền tải Video/Audio (Backend + Frontend)
- **Backend:** Quản lý vòng đời phòng (`join-room`, `leave-room`, `disconnect`), WebRTC Signaling (`webrtc-offer`, `webrtc-answer`, `ice-candidate`, `media-state`).
- **Frontend:** `Lobby.jsx`, `useWebRTC.js`, `VideoGrid.jsx` và các nút điều khiển (Mic, Camera, Chia sẻ màn hình, Rời phòng).

#### Thành viên 2: Bảng vẽ cộng tác & Chat thời gian thực (Backend + Frontend)
- **Backend:** Nhận/broadcast nét vẽ (`draw-step`, `clear-board`), lưu lịch sử bảng vẽ (`sync-board`) và xử lý tin nhắn phòng (`chat-message`).
- **Frontend:** `Whiteboard.jsx` (HTML5 Canvas, Pointer Events, tọa độ `0..1`, bút, tẩy, màu, độ dày, tải PNG) và `ChatSidebar.jsx`.

---

## Quy ước sự kiện WebSocket chung

| Sự kiện | Hướng | Dữ liệu chính | Phụ trách chính |
| :--- | :--- | :--- | :--- |
| `join-room` / `leave-room` | Client -> Server | `{ roomId, userName }` | Thành viên 1 |
| `room-peers` / `user-joined` / `user-left` | Server -> Client | `{ userId, userName, peers }` | Thành viên 1 |
| `webrtc-offer` / `webrtc-answer` / `ice-candidate` | Client <-> Server | `{ targetId, sdp / candidate }` | Thành viên 1 |
| `media-state` | Client <-> Server | `{ audio, video }` | Thành viên 1 |
| `draw-step` / `clear-board` | Client <-> Server | `{ x0, y0, x1, y1, color, size, tool }` | Thành viên 2 |
| `sync-board` | Server -> Client | `{ strokes: [...] }` | Thành viên 2 |
| `chat-message` | Client <-> Server | `{ senderName, message, timestamp }` | Thành viên 2 |
