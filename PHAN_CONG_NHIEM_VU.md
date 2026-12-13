# Phân Công Nhiệm Vụ: Mini Meeting & Whiteboard

> **Dự án:** Nền tảng họp trực tuyến & Bảng vẽ cộng tác thời gian thực  
> **Số lượng thành viên:** 2 người (Mỗi người đảm nhiệm cả Backend và Frontend theo từng mảng tính năng)  
> **Công nghệ:** Node.js + Socket.io (WebSocket), WebRTC, React + Tailwind CSS, HTML5 Canvas

---

## 1. Cấu trúc thư mục làm việc

```text
Mini-Meeting-Whiteboard/
├── backend/
│   └── src/
│       ├── rooms/      # Quản lý phòng họp & dữ liệu bảng vẽ
│       ├── sockets/    # Định tuyến sự kiện WebSocket & Signaling
│       └── utils/      # Tiện ích backend
├── frontend/
│   └── src/
│       ├── components/ # UI: Lobby, MeetingRoom, VideoGrid, Whiteboard, ChatSidebar
│       ├── hooks/      # Custom hooks (useWebRTC, ...)
│       ├── services/   # Socket.io client
│       └── utils/      # Tiện ích frontend
```

---

## 2. Phân công chi tiết (Fullstack 50/50)

### Thành viên 1: Mảng Phòng họp & Video/Audio (Backend + Frontend)
- **Phần Backend (`backend/src/`):**
  - Dựng server Express + Socket.io, cấu hình CORS.
  - Quản lý danh sách phòng và thành viên (`join-room`, `leave-room`, `disconnect`).
  - Chuyển tiếp gói tin WebRTC Signaling (`webrtc-offer`, `webrtc-answer`, `ice-candidate`) và `media-state`.
- **Phần Frontend (`frontend/src/`):**
  - Thiết kế màn hình sảnh (`Lobby`) và khung layout phòng họp (`MeetingRoom`).
  - Xử lý `getUserMedia`, `RTCPeerConnection` trong `hooks/useWebRTC.js`.
  - Hiển thị lưới video nhiều người (`VideoGrid`) và thanh nút điều khiển Mic/Cam/Rời phòng.

### Thành viên 2: Mảng Bảng vẽ Whiteboard & Chat (Backend + Frontend)
- **Phần Backend (`backend/src/`):**
  - Xử lý sự kiện vẽ thời gian thực (`draw-step`, `clear-board`) và broadcast trong phòng.
  - Lưu lịch sử nét vẽ theo phòng để đồng bộ cho người mới vào (`sync-board`).
  - Xử lý sự kiện nhắn tin trong phòng (`chat-message`).
- **Phần Frontend (`frontend/src/`):**
  - Thiết kế bảng vẽ HTML5 Canvas (`Whiteboard`) mượt mà, chuẩn hóa tọa độ `0..1`.
  - Thanh công cụ vẽ: bút, tẩy, bảng màu, độ dày nét, xóa bảng, tải ảnh PNG.
  - Thiết kế khung Chat bên cạnh (`ChatSidebar`) hiển thị tin nhắn real-time.

---

## 3. Lộ trình phối hợp (4 Giai đoạn)

| Giai đoạn | Thành viên 1 (Meeting & Video) | Thành viên 2 (Whiteboard & Chat) |
| :--- | :--- | :--- |
| **Giai đoạn 1** | Dựng khung `backend/` + `frontend/`, tạo `join-room` & `Lobby` | Thiết lập `Whiteboard` Canvas vẽ local & khung `ChatSidebar` |
| **Giai đoạn 2** | Hoàn thiện WebRTC Signaling & `VideoGrid` kết nối nhiều người | Hoàn thiện đồng bộ `draw-step`, `sync-board`, `clear-board` qua Socket.io |
| **Giai đoạn 3** | Ghép `MeetingRoom` hoàn chỉnh, tối ưu Mic/Cam/Share Screen | Ghép `ChatSidebar` real-time, hoàn thiện công cụ vẽ (màu, tẩy, PNG) |
| **Giai đoạn 4** | Test mất kết nối, đa người dùng, sửa lỗi & deploy | Test đồng bộ đa màn hình, tối ưu UI/UX & đẩy code lên GitHub |

---

## 4. Quy trình Git & GitHub
- `main`: Nhánh ổn định.
- `dev`: Nhánh tích hợp chung.
- Nhánh cá nhân:
  - Thành viên 1: `feat/meeting-webrtc`
  - Thành viên 2: `feat/whiteboard-chat`
- Quy trình: `git pull origin dev` -> tạo nhánh `feat/...` -> code & commit -> `git push` -> tạo Pull Request vào `dev`.
