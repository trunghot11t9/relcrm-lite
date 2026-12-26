# RELCRM Lite

Sổ môi giới bất động sản bằng tiếng Việt, dành cho một người dùng. Bản 0.2.0 lưu hồ sơ trên trình duyệt và có thể xuất bản sao lưu JSON. Dự án dùng HTML, CSS và JavaScript thuần, không cần cài thư viện hoặc đăng ký tài khoản.

## Chạy thử trong hai phút

Tải mã nguồn bằng **Code → Download ZIP**, giải nén rồi mở `index.html` bằng trình duyệt hiện đại. Khi phát triển, có thể chạy `python -m http.server 8000 --bind 127.0.0.1` trong thư mục chứa tệp và mở http://127.0.0.1:8000. Hãy dùng cùng trình duyệt và địa chỉ cho các lần sau.

1. Trong **Liên hệ**, tạo “Liên hệ mẫu A”. Chọn **Cả hai** nếu người đó vừa có nhà bán vừa cần mua.
2. Trong **Bất động sản**, tạo “Nhà mẫu 01”, nhập giá **3,5 tỷ đồng** (dùng dấu thập phân theo trình duyệt) và chọn chủ vừa tạo. Tìm kiếm nhận cả chữ có dấu và không dấu.
3. Trong **Lịch chăm sóc**, tạo lịch gọi lại, chọn liên hệ và ngày hẹn. Chọn **Sửa → Hoàn tất** sau cuộc gọi. Chỉ số lịch cần làm cập nhật theo trạng thái.
4. Bấm **Sao lưu JSON**. Trên trình duyệt đích, mở ứng dụng, chọn **Khôi phục từ tệp**, kiểm tra số hồ sơ rồi xác nhận. Khôi phục thay thế toàn bộ dữ liệu hiện tại. Nên sao lưu trước khi thay thế.

## Phạm vi và dữ liệu

Phiên bản đầu phục vụ môi giới cá nhân. Chưa có tài khoản nhóm, phân quyền nhân viên, nhắc lịch tự động, AI hoặc tích hợp Zalo. Dữ liệu nhập trên máy nằm trong localStorage. Xóa dữ liệu trang hoặc dùng chế độ riêng tư có thể làm mất hồ sơ. Tệp sao lưu chứa thông tin liên hệ ở dạng văn bản đọc được. Chỉ chia sẻ bản sao lưu với người được phép, dùng dữ liệu giả khi báo lỗi công khai.

## Kiểm tra và đóng góp

Dùng Node.js 20 trở lên, chạy từ thư mục gốc:

```sh
node --test storage.test.js
```

Bộ kiểm thử kiểm tra liên kết chủ nhà và lịch hẹn, vai trò, giá, ngày, tính toàn vẹn bản sao lưu và phát hiện dữ liệu đã thay đổi ở tab khác. Để thử giao diện, thực hiện bốn bước ở trên, tải lại trang và đối chiếu số hồ sơ.

Giao diện nằm trong `index.html` và `style.css`. Luồng thao tác nằm trong `app.js`; quy tắc dữ liệu và định dạng sao lưu nằm trong `storage.js`. Khi gửi thay đổi, mô tả tình huống sử dụng và cách kiểm tra trong pull request. Khi báo lỗi, ghi trình duyệt, bước tái hiện và kết quả mong đợi.

Giấy phép [MIT](LICENSE).
