# feat: Bảng vẽ cộng tác và chat thời gian thực theo phòng

**Nhánh đề xuất** `feat/whiteboard-chat` → `dev`

## Mục tiêu

Cho phép thành viên cùng phòng vẽ và nhắn tin qua một kết nối Socket.IO. Người mới vào thấy trạng thái hiện tại của bảng, kể cả các vùng đã tẩy. Các phòng hoạt động độc lập.

## Thay đổi

- Bảng vẽ React và Canvas với Pointer Events, nét cong, chọn màu, tẩy, điều chỉnh độ dày, xóa có xác nhận và xuất PNG.
- Lưu lịch sử trong RAM theo phòng. Máy chủ sắp thứ tự, đổi phiên khi xóa và từ chối các đoạn mang phiên cũ.
- Chat nhận danh tính và thời gian từ máy chủ, có số chưa đọc và ngăn chat cho điện thoại.
- Adapter trong `demo` giúp kiểm tra hai tính năng trước khi ghép với phòng họp. Không chỉnh sửa phần video, audio hay signaling.
- Thêm kiểm thử nhiều client, kiểm tra điểm ảnh và tài liệu bàn giao bằng tiếng Việt.

## Cách kiểm tra

1. Sau khi cài Node.js, chạy `npm ci` ở gốc. Khởi động `npm run dev:server` và `npm run dev` trong hai cửa sổ.
2. Mở ba tab tại `http://127.0.0.1:5173`. Hai tab vào mã A, một tab vào mã B. Kiểm tra đồng bộ vẽ và chat ở A, đồng thời đảm bảo B không nhận dữ liệu của A.
3. Tẩy, tải ảnh PNG, đóng rồi mở lại chat, cho người thứ ba vào A và thử xóa khi tab khác đang vẽ.
4. Chạy `npm run lint`, `npm test`, `npm run build` và `npm run test:e2e`. Xem [kết quả và cách thiết lập trình duyệt](TEST_REPORT.md).

## Đề nghị Hoài Trinh rà soát khi tích hợp

- Xác nhận ánh xạ `socket.id`, `roomId` và kênh Socket.IO trong bộ quản lý thành viên.
- Gọi `syncBoard` sau khi gia nhập và `removeBoard` khi hủy phòng. Không đăng ký lại các sự kiện vòng đời đã có.
- Ghép hai component trong MeetingRoom theo [hướng dẫn](INTEGRATION_GUIDE.md). Thống nhất quyền xóa khi dùng hệ thống phòng thật. Bản demo cho phép mọi thành viên xóa.
- Lịch sử vẽ kết thúc khi hủy phòng. Chat chỉ giữ trong phiên xem. Chưa kiểm tra với WebRTC hoặc mạng ngoài máy demo.
