# Phân Công Nhiệm Vụ: Mini Meeting & Whiteboard

> **Dự án:** Nền tảng họp trực tuyến & Bảng vẽ cộng tác thời gian thực (Mini Meeting & Whiteboard)  
> **Số lượng thành viên:** 2 người  
> **Công nghệ cốt lõi:** WebSocket, WebRTC, HTML5 Canvas

---

## 1. Tổng quan kiến trúc hệ thống

Hệ thống gồm 2 phần chính giao tiếp với nhau qua **WebSocket** (định tuyến phòng, signaling WebRTC, đồng bộ nét vẽ, chat) và **WebRTC** (truyền luồng âm thanh/video P2P hoặc qua SFU):

```text
+-------------------+       WebSocket (Signaling, Chat, Draw)      +-------------------+
|   Frontend (A)    | <------------------------------------------> |   Backend Server  |
| Video + Canvas    |                                              | Room Router & WS  |
+-------------------+ <------------------------------------------> +-------------------+
         ^                                                                   ^
         |                WebRTC (Audio / Video Stream P2P)                  |
         +-------------------------------------------------------------------+
```

---

## 2. Phân công nhiệm vụ chi tiết

### Thành viên 1: Backend & Real-time Networking
**Vai trò:** Xây dựng máy chủ định tuyến phòng họp, WebRTC Signaling và đồng bộ dữ liệu thời gian thực.

- **Thiết lập dự án Backend:**
  - Khởi tạo server (Node.js + Express + `ws` hoặc `socket.io`, hoặc Python FastAPI + WebSockets).
  - Cấu trúc thư mục rõ ràng (`routes/`, `sockets/`, `rooms/`, `utils/`).
- **Quản lý phòng họp (Room Management):**
  - Tạo phòng họp với mã phòng duy nhất (`roomId`), tham gia phòng (`join-room`), rời phòng (`leave-room`).
  - Lưu trữ danh sách thành viên đang có mặt trong từng phòng và dọn dẹp phòng khi không còn ai.
- **WebRTC Signaling Server:**
  - Chuyển tiếp gói tin thiết lập kết nối WebRTC giữa các thành viên trong phòng: `offer`, `answer`, `ice-candidate`.
  - Cấu hình danh sách STUN/TURN server (ví dụ STUN công cộng của Google hoặc tự dựng Coturn nếu cần test khác mạng).
  - Xử lý thông báo trạng thái media (`toggle-audio`, `toggle-video`, `screen-share`).
- **Đồng bộ Bảng vẽ (Whiteboard Sync):**
  - Nhận sự kiện vẽ từ client (`draw-start`, `draw-move`, `draw-end`, `clear-board`, `undo`) và broadcast ngay lập tức tới các thành viên khác trong cùng phòng.
  - Lưu lịch sử nét vẽ tạm thời (in-memory hoặc Redis) để thành viên mới vào phòng có thể nhận lại toàn bộ bảng vẽ hiện tại (`sync-board`).
- **Hệ thống Chat thời gian thực:**
  - Nhận tin nhắn từ client và broadcast kèm `senderId`, `senderName`, `timestamp` tới đúng phòng.
- **Độ ổn định & Kiểm thử:**
  - Xử lý mất kết nối đột ngột (`disconnect`), tránh rò rỉ bộ nhớ và zombie peer.
  - Viết tài liệu API / WebSocket Event Contract để Thành viên 2 tích hợp.

---

### Thành viên 2: Frontend, UI/UX & Interactive Canvas
**Vai trò:** Xây dựng giao diện phòng họp hiện đại, tích hợp luồng Video/Audio WebRTC, bảng vẽ Canvas mượt mà và khung Chat.

- **Thiết lập dự án Frontend:**
  - Khởi tạo ứng dụng (React / Next.js hoặc Vite + React + Tailwind CSS).
  - Thiết kế layout phòng họp hiện đại (Responsive, giao diện tối ưu không gian cho Video + Whiteboard + Chat).
- **Màn hình sảnh (Lobby / Pre-join):**
  - Nhập tên hiển thị, tạo phòng mới hoặc nhập `roomId` để tham gia.
  - Xem trước Camera & Micro (`getUserMedia`), chọn bật/tắt mic/cam trước khi vào phòng.
- **Khung Video nhiều người (WebRTC Client):**
  - Quản lý `RTCPeerConnection` cho từng thành viên trong phòng (Mesh topology).
  - Hiển thị lưới video (Video Grid) tự động co giãn theo số lượng người tham gia.
  - Thanh điều khiển dưới cùng: Bật/Tắt Mic, Bật/Tắt Camera, Chia sẻ màn hình (`getDisplayMedia`), Rời phòng, Sao chép link/mã phòng.
- **Bảng vẽ cộng tác (HTML5 Canvas):**
  - Xây dựng bảng vẽ mượt mà dùng Pointer Events (`pointerdown`, `pointermove`, `pointerup`) hỗ trợ cả chuột và màn hình cảm ứng.
  - Làm mịn nét vẽ (quadratic Bézier curve) và tối ưu render với `requestAnimationFrame`.
  - Chuẩn hóa tọa độ nét vẽ theo tỷ lệ `0..1` (theo kích thước canvas) để hiển thị đồng nhất trên mọi độ phân giải màn hình.
  - Thanh công cụ vẽ: Bút vẽ, Tẩy, Bảng chọn màu, Độ dày nét, Hoàn tác (Undo), Xóa toàn bộ bảng, Xuất ảnh PNG.
- **Khung Chat bên cạnh (Sidebar Chat & Participants):**
  - Hiển thị danh sách tin nhắn theo thời gian thực, phân biệt tin nhắn của mình và người khác.
  - Hiển thị tab danh sách thành viên trong phòng và trạng thái mic/cam của từng người.
  - Thông báo (badge) khi có tin nhắn mới nếu người dùng đang thu gọn khung chat.

---

## 3. Quy ước giao tiếp WebSocket (Event Contract)

Hai thành viên thống nhất dùng chung định dạng sự kiện JSON sau để ghép nối Frontend & Backend:

| Tên sự kiện | Hướng | Payload mẫu | Mô tả |
| :--- | :--- | :--- | :--- |
| `join-room` | Client -> Server | `{ roomId, userName }` | Tham gia phòng họp |
| `user-joined` | Server -> Clients | `{ userId, userName, peers }` | Thông báo có người mới vào |
| `user-left` | Server -> Clients | `{ userId }` | Thông báo có người rời phòng |
| `webrtc-offer` | Client <-> Server | `{ targetId, sdp }` | Gửi WebRTC SDP Offer |
| `webrtc-answer` | Client <-> Server | `{ targetId, sdp }` | Gửi WebRTC SDP Answer |
| `ice-candidate` | Client <-> Server | `{ targetId, candidate }` | Trao đổi ICE Candidate |
| `draw-step` | Client <-> Server | `{ x0, y0, x1, y1, color, size, tool }` | Tọa độ nét vẽ chuẩn hóa (0..1) |
| `clear-board` | Client <-> Server | `{ roomId }` | Xóa toàn bộ bảng vẽ |
| `sync-board` | Server -> Client | `{ strokes: [...] }` | Đồng bộ nét vẽ cũ cho người mới |
| `chat-message` | Client <-> Server | `{ senderName, message, timestamp }` | Tin nhắn văn bản trong phòng |

---

## 4. Lộ trình thực hiện (4 Giai đoạn)

| Giai đoạn | Thành viên 1 (Backend) | Thành viên 2 (Frontend) | Kết quả cần đạt |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1: Khởi tạo & Room** | Dựng WebSocket server, xử lý `join-room`, `leave-room` | Dựng UI sảnh (Lobby), layout phòng họp chính | 2 máy kết nối vào cùng 1 phòng thành công |
| **Giai đoạn 2: Video & Audio** | Hoàn thiện Signaling (`offer`, `answer`, `ice-candidate`) | Tích hợp `RTCPeerConnection`, hiển thị Video Grid, nút Mic/Cam | Nghe, nhìn thấy nhiều người trong phòng |
| **Giai đoạn 3: Whiteboard & Chat** | Broadcast sự kiện `draw-step`, `clear-board`, lưu `sync-board`, `chat-message` | Hoàn thiện Canvas vẽ mượt, thanh công cụ, khung Chat | Vẽ & chat đồng bộ thời gian thực không giật lag |
| **Giai đoạn 4: Hoàn thiện & Deploy** | Xử lý edge-case (rớt mạng), viết README, deploy server | Tối ưu UI/UX, responsive, test đa trình duyệt, deploy client | Demo hoàn chỉnh, đẩy code sạch lên GitHub |

---

## 5. Quy trình làm việc với Git & GitHub

### Cấu trúc nhánh (Branching)
- `main`: Nhánh chính ổn định, chỉ merge khi tính năng đã test chạy tốt.
- `dev`: Nhánh tích hợp chung của 2 thành viên.
- Nhánh tính năng cá nhân:
  - Thành viên 1: `feat/be-room-signaling`, `feat/be-whiteboard-sync`, `feat/be-chat`
  - Thành viên 2: `feat/fe-lobby-layout`, `feat/fe-webrtc-video`, `feat/fe-canvas-chat`

### Quy tắc Commit
Sử dụng chuẩn Conventional Commits:
- `feat: ...` (tính năng mới)
- `fix: ...` (sửa lỗi)
- `docs: ...` (cập nhật tài liệu)
- `refactor: ...` (tối ưu code)
- `style: ...` (chỉnh sửa giao diện/format)

### Quy trình đẩy code & Pull Request
1. Luôn kéo code mới nhất từ `dev`: `git pull origin dev`
2. Tạo nhánh mới cho tính năng: `git checkout -b feat/ten-tinh-nang`
3. Code, test và commit: `git add . && git commit -m "feat: mo ta ngan gon"`
4. Đẩy nhánh lên GitHub: `git push -u origin feat/ten-tinh-nang`
5. Tạo **Pull Request** vào nhánh `dev` và nhờ thành viên còn lại review trước khi merge.
