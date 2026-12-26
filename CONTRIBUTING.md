# Đóng góp cho RELCRM Lite

Để báo lỗi, ghi trình duyệt và cách mở ứng dụng, các bước tái hiện, điều xảy ra và kết quả mong đợi. Có thể dùng bộ dữ liệu trong examples để hai người bắt đầu cùng một trạng thái. Khi lỗi liên quan đến nhiều tab, ghi rõ tab nào mở trước và tab nào lưu trước.

Để sửa mã, tạo nhánh từ main, ví dụ:

```sh
git switch -c fix/kiem-tra-ngay-hen
node --test storage.test.js
git diff
```

Nếu sửa quy tắc dữ liệu, thêm một ca có thể tái hiện lỗi trong storage.test.js. Nếu sửa giao diện, chạy lại ca môi giới trong README và mô tả bước đã kiểm tra. Trong pull request, ghi rõ phần chưa thử. Chỉ dùng tên, giá và lịch hẹn giả lập khi gửi ảnh hoặc tệp minh họa.
