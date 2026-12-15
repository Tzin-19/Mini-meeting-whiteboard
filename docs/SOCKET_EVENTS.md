# Sự kiện Socket.IO cho bảng vẽ và chat

Dùng một kết nối Socket.IO 4 cho mỗi tab. Client gọi `socket.timeout(ms).emit(event, data, (err, result) => …)`. Máy chủ xác nhận bằng `{"ok":true}` hoặc `{"ok":false,"error":"..."}`. Tham số `err` báo lỗi chờ xác nhận ở client. Nội dung vẽ và chat được phát qua sự kiện riêng tới **cả người gửi**. Không chèn tin nhắn thêm lần nữa khi nhận xác nhận.

## Phòng và danh tính

Adapter demo lưu `{roomId, channel, userId, userName}` trên máy chủ. Handler lấy thành viên qua `getMember(socket)`, kiểm tra socket còn trong kênh và từ chối nếu mã phòng client khai khác phòng hiện tại. Tên kênh demo là `meeting:` ghép với mã phòng. `userId` bằng `socket.id`. Client không quyết định kênh gửi, người gửi hoặc đồng hồ máy chủ.

| Sự kiện | Hướng | Dữ liệu và tác dụng |
| --- | --- | --- |
| `join-room` | Client → demo | `{"roomId":"A","userName":"Thọ"}`. Mã tối đa 64, tên tối đa 50 ký tự. Gửi `sync-board` rồi xác nhận kèm `userId`. Gọi lại sau reconnect. |
| `leave-room` | Client → demo | `{}`. Rời kênh. Adapter xóa dữ liệu nếu không còn người. |
| `disconnect` | Nội bộ Socket.IO | Dọn thành viên ở adapter. Client dừng vẽ, bỏ nét tạm và chờ tham gia lại. |
| `sync-board` | Server → một client | `{"roomId":"A","epoch":"e1","strokes":[]}`. Thay thế toàn bộ lịch sử. |
| `request-board` | Client → server | `{"roomId":"A"}`. Gửi lại `sync-board` nếu phát hiện thiếu đoạn. Tối đa một lần mỗi giây trên một kết nối. |
| `draw-step` | Hai chiều | Một đoạn bút hoặc tẩy. Máy chủ kiểm tra, đánh số và phát về phòng. |
| `clear-board` | Hai chiều | Gửi `{"roomId":"A","epoch":"e1"}`. Phòng nhận `{"roomId":"A","epoch":"e2"}`, bắt đầu lại từ `seq=1`. |
| `chat-message` | Hai chiều | Client chỉ cần gửi `{"roomId":"A","message":"Xin chào"}`. Máy chủ bổ sung danh tính, thời gian và mã tin. |

## Nét vẽ

Ví dụ client gửi một đoạn cong. Mã phiên minh họa viết ngắn, mã thật do máy chủ tạo.

```json
{"roomId":"A","epoch":"e1","clientStepId":7,"x0":0.1,"y0":0.2,"cx":0.2,"cy":0.4,"x1":0.3,"y1":0.4,"color":"#2563EB","size":5,"tool":"pen"}
```

Một đoạn trong `sync-board.strokes` có cấu trúc như gói máy chủ phát trực tiếp.

```json
{"roomId":"A","epoch":"e1","seq":1,"senderId":"socket-A","clientStepId":7,"x0":0.1,"y0":0.2,"cx":0.2,"cy":0.4,"x1":0.3,"y1":0.4,"color":"#2563EB","size":5,"tool":"pen"}
```

- Bảy trường cơ bản là `x0,y0,x1,y1,color,size,tool`. Tọa độ là số hữu hạn trong [0,1]. Hai điểm bằng nhau có thể biểu diễn một chấm. `cx,cy` cùng có mặt để vẽ cong, cùng vắng để vẽ thẳng.
- `color` có dạng #RRGGBB, `size` nguyên từ 1 đến 50, `tool` nhận `pen` hoặc `eraser`. `clientStepId` là số nguyên an toàn không âm do client tăng dần để đối chiếu bản xem trước.
- Máy chủ hỗ trợ gói cơ bản cũ thiếu mã phiên. **Client tích hợp phải gửi epoch** cho cả vẽ và xóa để máy chủ phân biệt yêu cầu trước và sau lần xóa. Lấy từ `sync-board` hoặc `clear-board` gần nhất. Không gửi lại nét cũ dưới mã mới.
- Nếu hết bộ nhớ hoặc sai phiên, máy chủ không phát gói. Client bỏ nét tạm bị từ chối. Khi nhận đoạn có `seq` đã áp dụng, client bỏ qua. Nếu số bị nhảy, client dừng bút và gọi `request-board`.

## Tin nhắn

Ví dụ gói máy chủ phát vào phòng A.

```json
{"roomId":"A","id":"4b621807-6031-4c41-a78d-d784345082b9","senderId":"socket-A","senderName":"Thọ","timestamp":1730000000000,"message":"Xin chào"}
```

`timestamp` tính bằng mili giây từ Unix epoch. Tin phải là chuỗi tối đa 2.000 đơn vị UTF-16 trước khi cắt khoảng trắng hai đầu và còn nội dung sau khi cắt. Giới hạn 8 tin trong 5 giây mỗi kết nối. Khi chờ quá 6 giây, xem lại danh sách trước khi gửi thủ công để tránh trùng. Trình duyệt không tự thử gửi lại.
