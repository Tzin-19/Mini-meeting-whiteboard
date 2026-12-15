# Mini Meeting & Whiteboard

Nền tảng họp trực tuyến & Bảng vẽ cộng tác thời gian thực sử dụng **WebSocket**, **WebRTC** và **HTML5 Canvas**.

## Tính năng chính
- **Họp trực tuyến đa người (Video & Audio):** Truyền tải âm thanh/hình ảnh thời gian thực qua WebRTC, hỗ trợ bật/tắt micro, camera và chia sẻ màn hình.
- **Bảng vẽ cộng tác (Whiteboard):** Vẽ mượt mà trên Canvas, hỗ trợ nhiều người cùng tương tác và đồng bộ nét vẽ tức thì qua WebSocket.
- **Chat trong phòng họp:** Nhắn tin thời gian thực và theo dõi danh sách người tham gia.

## Tài liệu dự án
- [Chạy thử bảng vẽ và chat bằng hai tab](./docs/WHITEBOARD_CHAT.md)
- [Tích hợp vào phòng họp](./docs/INTEGRATION_GUIDE.md) · [Sự kiện Socket.IO](./docs/SOCKET_EVENTS.md) · [Kết quả kiểm thử](./docs/TEST_REPORT.md)
- Xem chi tiết phân công công việc cho 2 thành viên tại: [PHAN_CONG_NHIEM_VU.md](./PHAN_CONG_NHIEM_VU.md)

## Cấu trúc dự án dự kiến
```text
Mini-Meeting-Whiteboard/
├── backend/              # WebSocket Server & WebRTC Signaling
├── frontend/             # Giao diện phòng họp, Video Grid, Canvas & Chat
├── PHAN_CONG_NHIEM_VU.md # Bảng phân công nhiệm vụ 2 thành viên
├── .gitignore
└── README.md
```
