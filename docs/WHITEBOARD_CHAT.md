# Bảng vẽ cộng tác và trò chuyện trong phòng

Phần việc của Hữu Thọ cho Mini Meeting. Nhánh này dựa trên `origin/dev`, nơi bản phân công cũ còn chia nhóm theo frontend và backend. Phạm vi triển khai theo [phân công Fullstack trên main](https://github.com/Tzin-19/Mini-meeting-whiteboard/blob/7c9f1a8/PHAN_CONG_NHIEM_VU.md) và yêu cầu riêng của nhóm. Mã tích hợp nằm trong `frontend/src` và `backend/src`. Thư mục `demo` thay thế tạm thời phần quản lý phòng để chạy thử.

## Chạy trên Windows

Cần Node.js 22.12 trở lên, khuyến nghị Node.js 24. Chạy trong thư mục gốc chứa `package-lock.json`. Chỉ cần cài một lần cho cả hai phần.

```powershell
Set-Location E:\laptrinhmang
npm.cmd ci
npm.cmd run dev:server
```

Giữ cửa sổ đó mở. Trong PowerShell thứ hai chạy:

```powershell
Set-Location E:\laptrinhmang
npm.cmd run dev
```

Mở [http://127.0.0.1:5173](http://127.0.0.1:5173). Máy chủ Socket.IO lắng nghe ở `127.0.0.1:3001`. Trình duyệt dùng proxy `/socket.io` của Vite. Cổng 3001 không có giao diện web. Dừng từng tiến trình bằng Ctrl+C.

Cấu hình mặc định không cần tệp `.env`. Khi cổng 3001 bận, sao chép `.env.example` thành `.env`, sửa `PORT` rồi khởi động lại cả hai tiến trình. Chỉ đặt `VITE_SOCKET_URL` khi đã có máy chủ riêng chấp nhận nguồn của ứng dụng. Biến bắt đầu bằng `VITE_` có thể đọc được trên trình duyệt.

## Kịch bản trình diễn

1. Mở hai tab, nhập hai tên và cùng mã `LTM-01`. Mã phân biệt chữ hoa và chữ thường. Dùng nút mã phòng để sao chép mã.
2. Vẽ một hình ở tab A. Ở B, thử tẩy một phần, đổi độ dày 1–50 và chọn màu tùy chỉnh, ví dụ `#115522`. Chọn một màu sẽ chuyển về bút.
3. Đổi kích thước cửa sổ. Mở tab C cùng mã để thấy cả phần đã tẩy. Vào mã `LTM-02` để đối chiếu hai bảng độc lập.
4. Đóng chat ở A, gửi tin từ B. A sẽ thấy số chưa đọc. Mở lại, nhấn Enter để gửi, Shift+Enter để xuống dòng. Khi cuộn lên đọc, bấm **Tin nhắn mới** để trở về cuối.
5. Tải PNG trước khi xóa. Thử **Xóa bảng → Hủy**, rồi **Xóa bảng → Xóa tất cả**. Khi xác nhận, mọi thành viên trong phòng đều nhận bảng trắng.
6. Thử ngắt mạng ở một tab trong lúc tab khác vẫn ở phòng. Khi kết nối lại, bảng tải lại nội dung hiện tại. Rời phòng ở tất cả các tab sẽ giải phóng bảng.

## Mã nguồn và luồng dữ liệu

| Vị trí | Chức năng |
| --- | --- |
| `demo/client`, `demo/server.js` | Biểu mẫu vào phòng, socket dùng chung, proxy phía trình duyệt qua Vite và adapter phòng trong bộ nhớ |
| `frontend/src/components/Whiteboard` | Giấy vẽ, thanh công cụ, hộp thoại, bộ đệm nét đã xác nhận và nét tạm |
| `frontend/src/components/Chat` | Danh sách, ô nhập, trạng thái chưa đọc, ngăn chat dưới 900 px |
| `frontend/src/hooks` | Vòng đời trình nghe Socket.IO, trạng thái thao tác và kết nối |
| `frontend/src/utils` | Tọa độ, Bézier, xuất PNG và định dạng giờ |
| `backend/src/rooms` | Lịch sử theo mã phòng trong Map |
| `backend/src/sockets`, `backend/src/utils` | Kiểm tra thành viên, dữ liệu và phát sự kiện |
| `test`, `e2e` | Kiểm thử Node và Playwright |

### Tại sao hai màn hình nhìn thấy cùng một hình?

Canvas có khổ chuẩn 1200 × 800, luôn giữ tỷ lệ 3:2. Vị trí con trỏ tính theo khung CSS của giấy, với `x = (clientX - left) / width` và `y = (clientY - top) / height`. Mỗi tọa độ nằm trong [0, 1]. Ví dụ (0,25 | 0,5) nằm ở (300, 400) trên giấy 1200 × 800 và (150, 200) trên giấy 600 × 400. Đường kính bút cũng nhân với chiều rộng thực tế chia 1200.

Khi nhấn bút, ứng dụng vẽ một chấm. Trong lúc di chuyển, mỗi khung hình lấy mẫu gần nhất, nối các trung điểm bằng đường cong Bézier bậc hai. Lúc nhả bút, đoạn cuối tới đúng điểm thả. Pointer Capture giữ luồng sự kiện kể cả khi vượt mép giấy. ResizeObserver phát lại lịch sử ở độ phân giải mới có tính mật độ điểm ảnh.

### Ai quyết định thứ tự khi hai người cùng vẽ?

Trình duyệt xem trước thao tác ngay. Máy chủ đánh số `seq` cho từng đoạn, lưu rồi gửi lại cho cả phòng. Trình duyệt ghép đoạn của mình bằng `senderId` và `clientStepId`. Bản đệm chứa các đoạn đã xác nhận theo thứ tự máy chủ. Nếu người khác vẽ xen vào, các đoạn đang chờ được đặt lên bản đệm đó. Tẩy là vẽ trắng theo cùng quy tắc. Nếu thiếu số thứ tự, ứng dụng xin lại lịch sử.

Khi có thành viên mới, máy chủ gửi bản sao lịch sử ngay sau khi vào kênh. Clear thay mã phiên `epoch`, bỏ đoạn đang chờ và từ chối gói cũ có mã phiên trước. PNG được dựng lại trên giấy trắng riêng, gồm cả các nét tạm đang thấy, từ 2400 × 1600 đến 3840 × 2560. `toBlob` tạo tệp `whiteboard-{roomId}-{timestamp}.png` và URL tạm được thu hồi sau khi tải.

### Chat

Máy chủ lấy tên và mã người gửi từ phiên đã vào phòng, tạo mã tin và thời gian. Trình duyệt hiển thị văn bản thuần, bỏ mã tin đã thấy và ghi nhận người gửi tại thời điểm nhận. Nhờ vậy, hai người trùng tên vẫn có hai phía hội thoại riêng. Danh sách tồn tại khi thu gọn chat và khi socket kết nối lại trong cùng màn hình.

## Giới hạn

- Demo một tiến trình trên máy cục bộ. Ai biết mã đều có thể tham gia và xóa bảng. Nhóm cần nối với quyền thành viên của phòng họp thật trước khi mở cho người dùng bên ngoài.
- Lịch sử nằm trong RAM. Khởi động lại máy chủ hoặc khi người cuối cùng mất kết nối sẽ xóa bảng demo. Không lưu hay gửi bù tin nhắn khi vắng mặt. Tải lại trang sẽ mất chat cục bộ.
- Giới hạn 512 bảng, 50.000 đoạn mỗi bảng, 200.000 đoạn tổng cộng. Khi đầy, máy chủ từ chối thêm và báo lỗi, giữ nguyên các nét cũ. Hãy tải PNG và thống nhất với cả nhóm trước khi xóa. Bảng lớn cần thêm thời gian tải và phát lại.
- Không bao gồm WebRTC, danh sách mic/cam, quản lý phòng thật, hoàn tác hay triển khai hạ tầng. Mục hoàn tác xuất hiện ở tài liệu cũ của dev, ngoài danh sách công cụ đã chốt trên main.

Xem [giao thức](SOCKET_EVENTS.md), [cách tích hợp](INTEGRATION_GUIDE.md), [kết quả kiểm thử](TEST_REPORT.md) và [bản nháp PR](PULL_REQUEST.md).

## Tệp bàn giao so với origin/dev

| Thao tác | Thư mục | Tệp |
| --- | --- | --- |
| Thêm | Gốc | `.env.example`, `eslint.config.js`, `package-lock.json`, `package.json`, `playwright.config.js`, `vite.config.js` |
| Sửa | Gốc | `.gitignore`, `README.md` |
| Thêm | `backend/src/rooms` | `whiteboardStore.js` |
| Thêm | `backend/src/sockets` | `chatSocket.js`, `member.js`, `whiteboardSocket.js` |
| Thêm | `backend/src/utils` | `validators.js` |
| Thêm | `demo/client` | `Entry.jsx`, `Sketch.jsx`, `index.html`, `main.jsx`, `mark.svg`, `socket.js`, `style.css` |
| Thêm | `demo` | `server.js` |
| Thêm | `e2e` | `board.spec.js`, `chat.spec.js`, `helpers.js`, `servers.js` |
| Thêm | `frontend/src/components/Chat` | `ChatInput.jsx`, `ChatMessage.jsx`, `ChatSidebar.jsx` |
| Thêm | `frontend/src/components/Whiteboard` | `BrushSizePicker.jsx`, `ColorPicker.jsx`, `Whiteboard.jsx`, `WhiteboardToolbar.jsx`, `boardRenderer.js`, `whiteboard.css` |
| Thêm | `frontend/src/hooks` | `useChat.js`, `useWhiteboard.js` |
| Thêm | `frontend/src/utils` | `canvasUtils.js`, `exportCanvas.js`, `timeUtils.js` |
| Thêm | `test` | `canvas.test.js`, `server.test.js` |
| Thêm | `docs` | `INTEGRATION_GUIDE.md`, `PULL_REQUEST.md`, `SOCKET_EVENTS.md`, `TEST_REPORT.md`, `WHITEBOARD_CHAT.md` |
