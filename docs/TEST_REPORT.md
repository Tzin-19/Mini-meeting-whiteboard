# Báo cáo kiểm thử Whiteboard và Chat

Ngày 15/12/2026 · Windows · Node.js 24.11.1 · npm 11.6.2 · Socket.IO 4.8.4 · Playwright 1.66.0.

## Kết quả cuối

| Lệnh | Kết quả |
| --- | --- |
| `npm.cmd install` | Đã cài, có lockfile. Môi trường này cần `$env:NODE_USE_SYSTEM_CA="1"` để npm dùng kho chứng chỉ Windows. |
| `npm.cmd run dev:server` và `npm.cmd run dev` | Hai tab ở cổng 5173 trao đổi thành công tin nhắn theo một hướng và nét vẽ theo hướng ngược lại qua máy chủ cổng 3001. |
| `npm.cmd run lint` | Đạt, ESLint 10 không báo lỗi. |
| `npm.cmd run build` | Đạt, Vite tạo `dist`. |
| `npm.cmd test` | 14/14 đạt, gồm 6 kiểm thử Canvas và 8 kiểm thử kho dữ liệu, xác thực, Socket.IO. |
| `npm.cmd run test:e2e` | Chrome 7/7 đạt. |
| `npm.cmd run test:e2e -- board.spec.js --repeat-each=3 --grep TC26` | Kiểm tra riêng thao tác chạm trên Chrome, 3/3 lượt đạt. |
| `$env:BROWSER_CHANNEL="msedge"` rồi `npm.cmd run test:e2e` | Edge 7/7 đạt. |

Chạy ở thư mục gốc. Playwright tự khởi tạo máy chủ trên cổng ngẫu nhiên và trang thử tại cổng 5176. Nếu máy không có Chrome hoặc Edge, chạy `npx.cmd playwright install chromium` và để trống biến `BROWSER_CHANNEL`. Để dùng lại mặc định trong PowerShell, chạy `Remove-Item Env:BROWSER_CHANNEL` nếu đã đặt biến đó.

## Đối chiếu 28 tình huống

Các bài kiểm thử tự động gộp nhiều tình huống. Cột minh chứng dùng **Node** cho `test/server.test.js` và `test/canvas.test.js`, **Bảng** cho `e2e/board.spec.js` và **Chat** cho `e2e/chat.spec.js`. Các kiểm thử trình duyệt dùng máy chủ Socket.IO thật trên máy cục bộ.

| Mã | Thao tác và kết quả kiểm tra | Minh chứng | Kết quả |
| --- | --- | --- | --- |
| TC01 | Click tạo chấm, đường cong liên tục và kết thúc tại điểm thả | Bảng, Node | Đạt |
| TC02 | Hai tab nhận đúng nét của nhau | Bảng, Node | Đạt |
| TC03 | Hai người vẽ cùng lúc, cả hai nhận cùng thứ tự | Bảng, Node | Đạt |
| TC04 | Vẽ, xóa và nhắn ở A không thay đổi B | Node | Đạt |
| TC05 | Người vào sau nhận các nét trước đó | Bảng, Node | Đạt |
| TC06 | Người vào sau thấy vùng đã tẩy màu trắng | Bảng, Node | Đạt |
| TC07 | Hủy lệnh xóa giữ nội dung, xác nhận xóa làm trắng các bảng | Bảng, Node | Đạt |
| TC08 | Vào sau khi xóa nhận lịch sử rỗng | Bảng, Node | Đạt |
| TC09 | Bảng màu và HEX tùy chỉnh cho đúng màu | Bảng | Đạt |
| TC10 | Kiểm tra điểm trong và ngoài nét 30 đơn vị, đường kính đổi theo tỷ lệ | Bảng, Node | Đạt |
| TC11 | Thao tác tẩy xuất hiện ở máy còn lại | Bảng, Node | Đạt |
| TC12 | Đọc lại tệp PNG bằng pngjs, kiểm tên, kích thước, nền, vùng vẽ và vùng tẩy | Bảng | Đạt |
| TC13 | Thay kích thước và đổi chiều vẫn giữ hình | Bảng, Node | Đạt |
| TC14 | So tọa độ và điểm ảnh ở nhiều kích thước, giữ tỷ lệ 3:2 | Bảng, Node | Đạt |
| TC15 | Tin đến người cùng phòng, xuống dòng, không gửi khi đang ghép ký tự | Chat, Node | Đạt |
| TC16 | Mã người gửi, tên, giờ và phía hiển thị đúng | Chat, Node | Đạt |
| TC17 | Chuỗi trắng bị chặn ở cả hai phía | Chat, Node | Đạt |
| TC18 | Tin 2.000 ký tự không tràn ngang. Trên 2.000 bị từ chối | Chat, Node | Đạt |
| TC19 | Thu gọn rồi nhận một tin, hiển thị số 1. Mở lại xóa số chưa đọc | Chat | Đạt |
| TC20 | Hai người cùng tên được phân biệt theo id | Chat, Node | Đạt |
| TC21 | Mô phỏng mất mạng, tham gia lại, nhận đủ đoạn, không lặp tin | Chat, Node | Đạt |
| TC22 | Đổi phòng không đem theo tin và nét cũ | Chat, Node | Đạt |
| TC23 | Từ chối sai tọa độ, màu, công cụ, kích thước và dữ liệu ngoài phòng | Node | Đạt |
| TC24 | Đếm listener của 4 sự kiện trước, sau tháo và khi gắn lại được 1, 0, 1 | Chat, Node | Đạt |
| TC25 | Giữ dữ liệu khi còn người, tạo phiên mới khi phòng đã trống | Node | Đạt |
| TC26 | Mô phỏng chạm, kéo, tẩy, xoay ngang, không cuộn trang và mở ngăn chat | Bảng, Chat | Đạt trong giả lập |
| TC27 | Xóa trong lúc giữ bút, từ chối nét thuộc phiên cũ | Bảng, Node | Đạt |
| TC28 | Người vào giữa lúc vẽ ghép được lịch sử với các bước mới, không mất hoặc trùng bước | Bảng, Node | Đạt |

## Lỗi đã xử lý và điều kiện thử

- React StrictMode có thể giữ Canvas hiển thị nhưng tạo bộ đệm mới 300 × 150. Lúc hai người vẽ xen nhau, bản vẽ từng bị sai khi sao chép bộ đệm. Đã kiểm tra kích thước cả hai Canvas trước khi bỏ qua resize và thêm kiểm thử hồi quy.
- So màu của đường cong trên trình duyệt cho phép sai số tối đa 1/255 mỗi kênh do làm tròn. Phép kiểm tra ảnh PNG vẫn đối chiếu chính xác. Lần chạy chung ban đầu có một lần thiếu màu ở thao tác cảm ứng. Khi theo dõi riêng 8 lượt, máy chủ nhận đúng các điểm. Bài kiểm thử giờ chờ trạng thái chọn màu và xác nhận từng đoạn hiển thị trước khi phát thao tác kế tiếp.
- Cách chạy máy chủ con ban đầu trên Windows có thể giữ cổng sau khi kiểm thử kết thúc. Bộ kiểm thử hiện chạy hai máy chủ trong cùng tiến trình và đóng trong bước dọn dẹp.
- Proxy Vite có thể in `ECONNRESET` lúc Playwright chủ động cắt mạng. Kiểm tra kết nối lại dựa trên trạng thái bảng, số listener và tin nhắn thực nhận.

## Chưa kiểm thử

Chrome và Edge đều dùng Chromium. Chưa thử trên Safari, Firefox, điện thoại vật lý, bút cảm ứng thật, mạng bên ngoài hoặc khi ghép vào WebRTC của nhóm. Chưa đo tải nhiều phòng đồng thời đến giới hạn RAM. Các kiểm thử dung lượng dùng ngưỡng nhỏ có thể tái hiện.
