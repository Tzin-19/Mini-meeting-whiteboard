# Phân Công Nhiệm Vụ: Mini Meeting & Whiteboard

> **Dự án:** Nền tảng họp trực tuyến & Bảng vẽ cộng tác thời gian thực  
> **Số lượng thành viên:** 2 người (Làm chung phần khung/tích hợp + chia đều 50/50 Backend & Frontend theo mảng tính năng)  
> **Công nghệ:** Node.js + Socket.io (WebSocket), WebRTC, React + Tailwind CSS, HTML5 Canvas

---

## 1. Bản đồ thư mục & file (Khi tải code từ Git về)

```text
Mini-Meeting-Whiteboard/
├── backend/src/
│   ├── server.js                 # [Làm chung] Khởi tạo Express, Socket.io & CORS
│   ├── rooms/
│   │   ├── roomManager.js        # [Làm chung] Khung quản lý phòng
│   │   ├── peerStore.js          # [Thành viên 1] Thành viên & trạng thái Mic/Cam
│   │   └── boardStore.js         # [Thành viên 2] Lịch sử nét vẽ theo phòng
│   ├── sockets/
│   │   ├── index.js              # [Làm chung] Đăng ký kết nối socket
│   │   ├── meetingSocket.js      # [Thành viên 1] Phòng họp & WebRTC Signaling
│   │   └── whiteboardSocket.js   # [Thành viên 2] Đồng bộ bảng vẽ & Chat
│   └── utils/                    # [Làm chung] Tiện ích backend
└── frontend/src/
    ├── App.jsx                   # [Làm chung] Điều hướng Lobby <-> MeetingRoom
    ├── services/socket.js        # [Làm chung] Kết nối Socket.io client
    ├── hooks/useWebRTC.js        # [Thành viên 1] Media & RTCPeerConnection
    ├── components/
    │   ├── MeetingRoom.jsx       # [Làm chung] Layout ghép Video + Canvas + Chat
    │   ├── Lobby.jsx             # [Thành viên 1] Màn hình nhập tên & mã phòng
    │   ├── VideoGrid.jsx         # [Thành viên 1] Lưới video & nút Mic/Cam
    │   ├── Whiteboard.jsx        # [Thành viên 2] Bảng vẽ Canvas & công cụ vẽ
    │   └── ChatSidebar.jsx       # [Thành viên 2] Khung chat real-time
    └── utils/                    # [Làm chung] Tiện ích frontend
```

---

## 2. Phần việc làm chung (Thành viên 1 & Thành viên 2)

- **Khởi tạo môi trường & khung dự án:** Cùng cài đặt `backend/` (`server.js`, `rooms/roomManager.js`, `sockets/index.js`) và `frontend/` (`App.jsx`, `services/socket.js`).
- **Chốt Event Contract:** Thống nhất tên sự kiện và cấu trúc JSON trên Socket.io để tránh lệch dữ liệu khi ghép code.
- **Xây dựng layout chung (`MeetingRoom.jsx`):** Cùng thiết kế bố cục phòng họp gồm Header, khu vực Video, Bảng vẽ Canvas và Khung Chat.
- **Kiểm thử & Hoàn thiện:** Test chạy thực tế trên nhiều tab/thiết bị, sửa lỗi đồng bộ, review Pull Request cho nhau trên GitHub.

---

## 3. Phần phụ trách chính của từng thành viên (Fullstack 50/50)

### Thành viên 1: Mảng Phòng họp & Video/Audio (Backend + Frontend)
- **Phần Backend (`peerStore.js`, `meetingSocket.js`):**
  - Quản lý danh sách phòng và thành viên (`join-room`, `leave-room`, `disconnect`).
  - Chuyển tiếp gói tin WebRTC Signaling (`webrtc-offer`, `webrtc-answer`, `ice-candidate`) và `media-state`.
- **Phần Frontend (`Lobby.jsx`, `useWebRTC.js`, `VideoGrid.jsx`):**
  - Thiết kế màn hình sảnh (`Lobby`) và thanh điều khiển phòng họp (Mic, Cam, Chia sẻ màn hình, Rời phòng).
  - Xử lý `getUserMedia`, `RTCPeerConnection` trong `hooks/useWebRTC.js`.
  - Hiển thị lưới video nhiều người (`VideoGrid`).

### Thành viên 2: Mảng Bảng vẽ Whiteboard & Chat (Backend + Frontend)
- **Phần Backend (`boardStore.js`, `whiteboardSocket.js`):**
  - Xử lý sự kiện vẽ thời gian thực (`draw-step`, `clear-board`) và broadcast trong phòng.
  - Lưu lịch sử nét vẽ theo phòng để đồng bộ cho người mới vào (`sync-board`).
  - Xử lý sự kiện nhắn tin trong phòng (`chat-message`).
- **Phần Frontend (`Whiteboard.jsx`, `ChatSidebar.jsx`):**
  - Thiết kế bảng vẽ HTML5 Canvas (`Whiteboard`) mượt mà, chuẩn hóa tọa độ `0..1`.
  - Thanh công cụ vẽ: bút, tẩy, bảng màu, độ dày nét, xóa bảng, tải ảnh PNG.
  - Thiết kế khung Chat bên cạnh (`ChatSidebar`) hiển thị tin nhắn real-time.

---

## 4. Lộ trình phối hợp (4 Giai đoạn)

| Giai đoạn | Làm chung (Cả 2 người) | Thành viên 1 (Meeting & Video) | Thành viên 2 (Whiteboard & Chat) |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1** | Dựng khung `backend/` + `frontend/`, chốt Event Contract | Code `join-room` & màn hình `Lobby` | Code `Whiteboard` Canvas vẽ local & khung `ChatSidebar` |
| **Giai đoạn 2** | Test kết nối Socket.io giữa Client & Server | Hoàn thiện WebRTC Signaling & `VideoGrid` | Hoàn thiện đồng bộ `draw-step`, `sync-board`, `clear-board` |
| **Giai đoạn 3** | Ghép toàn bộ vào `MeetingRoom.jsx` hoàn chỉnh | Tối ưu Mic/Cam/Chia sẻ màn hình | Hoàn thiện `ChatSidebar` real-time & công cụ vẽ (màu, tẩy, PNG) |
| **Giai đoạn 4** | Test đa người dùng, xử lý rớt mạng, deploy & push GitHub | Fix bug luồng Video/Audio | Fix bug đồng bộ nét vẽ/Chat |

---

## 5. Quy trình Git & GitHub
- `main`: Nhánh ổn định.
- `dev`: Nhánh tích hợp chung.
- Nhánh cá nhân:
  - Thành viên 1: `feat/meeting-webrtc`
  - Thành viên 2: `feat/whiteboard-chat`
- Quy trình: `git pull` -> code trên nhánh riêng -> `git add .` -> `git commit` -> `git push` -> tạo Pull Request để thành viên còn lại review trước khi merge.
