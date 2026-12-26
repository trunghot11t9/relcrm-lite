# RELCRM Lite

RELCRM Lite là sổ làm việc bằng tiếng Việt cho môi giới bất động sản cá nhân. Trong một buổi dẫn khách đi xem nhà, môi giới cần trả lời ba câu: nhà này của ai, mình đã thống nhất gì với người mua, và cuộc gọi nào còn phải thực hiện? Ứng dụng lưu ba loại hồ sơ tương ứng: liên hệ, bất động sản và lịch chăm sóc.

Bản **0.2.0** dùng HTML, CSS và JavaScript thuần, lưu dữ liệu ngay trên trình duyệt. Một liên hệ có thể vừa là **đầu chủ** của một căn nhà vừa là **đầu khách** đang tìm mua căn khác.

## Chạy trên máy

Tải ZIP và giải nén, hoặc dùng Git:

```sh
git clone https://github.com/trunghot11t9/relcrm-lite.git
cd relcrm-lite
```

Mở `index.html` bằng trình duyệt hiện đại. Để phát triển với một địa chỉ ổn định, có thể chạy `python -m http.server 8000 --bind 127.0.0.1` rồi mở `http://127.0.0.1:8000`. Dùng lại cùng trình duyệt và địa chỉ để xem dữ liệu đã nhập.

## Một ca môi giới để tự thử

**Dữ liệu giả lập.** Chị An muốn bán nhà ở Mỹ An và tìm căn nhỏ hơn. Anh Bình có ngân sách 9 tỷ, muốn xem nhà sau giờ làm. Căn của chị An chào 8,8 tỷ. Các tên và mức giá chỉ phục vụ ví dụ.

Trên một hồ sơ trình duyệt dành cho thử nghiệm, chọn **Khôi phục từ tệp** rồi mở [bộ dữ liệu mẫu](examples/ca-moi-gioi.json). Kiểm tra hộp xác nhận hiển thị **2 liên hệ, 1 bất động sản, 2 lịch**. Khôi phục sẽ thay thế toàn bộ dữ liệu tại địa chỉ đang mở; nếu đang có hồ sơ riêng, chọn **Sao lưu JSON** trước.

| Thao tác | Kết quả mong đợi |
|---|---|
| Mở Liên hệ, tìm “chi an” | Có một hồ sơ “Chị An (mẫu)”, vai trò Cả hai. |
| Mở Bất động sản và tìm “my an” | Thấy Nhà mẫu Mỹ An, giá chào 8,8 tỷ, đầu chủ là chị An. |
| Sửa căn nhà, mở danh sách Đầu chủ | Có chị An. Anh Bình chỉ có vai trò Đầu khách nên không nằm trong danh sách này. |
| Mở Lịch chăm sóc | Việc xác nhận giờ với chủ đã hoàn tất. Việc gọi lại anh Bình còn cần làm. Tổng quan hiển thị 1 lịch cần làm. |
| Sau cuộc gọi, sửa lịch của anh Bình thành Hoàn tất | Tổng quan giảm từ 1 xuống 0 lịch cần làm; cả hai lịch vẫn còn để tra cứu. |
| Tải lại trang, xuất bản sao JSON rồi khôi phục trên trình duyệt thử thứ hai | Còn đủ 2 liên hệ, 1 căn và 2 lịch; căn nhà vẫn liên kết với chị An. |

## Quy tắc dữ liệu

- Vai trò thuộc về liên hệ. Một người vừa mua vừa bán có thể dùng chung một hồ sơ.
- Một bất động sản có thể để trống đầu chủ khi mới nhập. Khi chọn chủ, liên hệ phải có vai trò Đầu chủ hoặc Cả hai. Ứng dụng chặn đổi chủ đang đứng tên căn nhà thành người chỉ mua.
- Giá chào dùng đơn vị tỷ đồng. Có thể để trống khi chủ chưa báo giá. Giá đã nhập phải lớn hơn 0.
- Mỗi lịch cần một liên hệ, một ngày hẹn và một trạng thái. Lịch được gắn với người cần chăm sóc. Tên căn có thể ghi vào nội dung cuộc hẹn.
- Dữ liệu nằm trong localStorage. Tệp sao lưu JSON chứa thông tin ở dạng đọc được. Xóa dữ liệu trang có thể làm mất hồ sơ trên máy. Không đưa bản sao có thông tin khách thật vào kho công khai.

## Kiểm thử

Dùng Node.js 20 trở lên. Tại thư mục gốc, chạy:

```sh
node --test storage.test.js
```

| Nhóm | Ca tự động hiện có | Điều được kiểm tra |
|---|---:|---|
| Sao lưu và khôi phục | 2 | Dữ liệu và liên kết giữ nguyên sau một vòng xuất–nhập; từ chối phiên bản tệp lạ. |
| Danh tính | 1 | Từ chối hai liên hệ có cùng mã trong một bản dữ liệu. |
| Bất động sản | 3 | Từ chối chủ không tồn tại, người chỉ mua đứng tên chủ, giá âm. |
| Lịch chăm sóc | 3 | Từ chối lịch thiếu liên hệ hợp lệ, ngày không tồn tại và trạng thái ngoài danh mục. |
| Lưu cục bộ | 2 | Chấp nhận bộ dữ liệu rỗng; ghi đủ ba danh sách và phát hiện bản cũ khi tab khác đã lưu. |

Bộ 11 ca trên kiểm tra tầng dữ liệu. Bảng ca môi giới ở trên là hướng dẫn thử giao diện thủ công, với kết quả mong đợi. Chưa có bộ kiểm thử trình duyệt đầu cuối tự động. Cấu hình [GitHub Actions](.github/workflows/test.yml) dùng cùng lệnh Node cho push và pull request; trạng thái mỗi lần chạy do GitHub ghi nhận.

## Cấu trúc và đóng góp

| Tệp | Trách nhiệm |
|---|---|
| `index.html`, `style.css` | Khung giao diện, biểu mẫu và bố cục trên màn hình nhỏ. |
| `app.js` | Sửa hồ sơ, tìm kiếm, chuyển phân hệ, thao tác lịch và sao lưu trên giao diện. |
| `storage.js` | Quy tắc dữ liệu, kiểm tra liên kết và ghi/đọc bản sao lưu. |
| `storage.test.js` | Các ca kiểm thử chạy bằng Node tích hợp sẵn. |
| `examples/ca-moi-gioi.json` | Ví dụ có thể nhập trực tiếp để tái hiện một ca làm việc. |
| `.github/workflows/test.yml` | Chạy bộ kiểm thử dữ liệu trên GitHub Actions. |

Xem [hướng dẫn đóng góp](CONTRIBUTING.md) để báo lỗi hoặc gửi thay đổi. Bản này phục vụ một người dùng. Đồng bộ nhóm, phân quyền nhân viên, gửi Zalo và gợi ý bằng AI nằm ngoài phạm vi phiên bản hiện tại.

Giấy phép [MIT](LICENSE).
