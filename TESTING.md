# Kiểm thử BK Exchange

## Phạm vi đã thực hiện

Đã chạy 17 nhóm kiểm thử tự động qua trình duyệt Brave/Chromium headless bằng Playwright, trên website được phục vụ tĩnh tại localhost. Playwright chỉ là công cụ kiểm tra bên ngoài; website không cần hoặc tải thư viện này.

Kết quả: **17/17 nhóm đạt**, không ghi nhận lỗi JavaScript, request thất bại hoặc request đến dịch vụ ngoài trong các luồng kiểm thử. Đã kiểm tra cú pháp `app.js` và `data.js` bằng `node --check`.

Đã chạy lại đủ 17 nhóm sau khi chuyển sang giao diện bento đỏ – trắng – vàng. Đã xem ảnh chụp desktop 1440px và điện thoại 390px, kiểm tra panel không viền có CSS `box-shadow`, bố cục các ô lớn/nhỏ và bộ lọc trên điện thoại.

Đã kiểm tra thanh cuộn ngắn không ray ở menu, trang chính, dialog, hội thoại và textarea dài; thao tác cuộn/kéo, bàn phím, tự ẩn khi nội dung vừa khung. Lớp phủ dialog và menu điện thoại dùng trắng trong suốt kèm blur. Sau thay đổi vùng cuộn dialog, 17 nhóm chức năng tiếp tục đạt.

Sau khi đổi menu chọn và tăng cỡ chữ, đã chạy lại 17 nhóm bằng thao tác bấm menu mới (không gán trực tiếp giá trị select). Kiểm tra bổ sung đạt: Arrow/Home/End/Enter, Escape và bấm ra ngoài; menu trong dialog không bị cắt, Escape đóng menu trước dialog; đổi danh mục đồng bộ hình minh họa; hover hiện “Xem chi tiết”, bấm nội dung thẻ mở chi tiết; menu nằm gọn trong viewport 320–1440px. Không ghi nhận lỗi JavaScript hoặc request dịch vụ ngoài.

Các kích thước màn hình đã kiểm tra: **1440, 1024, 768, 390 và 320px**. Không có tràn ngang trang. Đã chạy luồng đăng nhập, menu, đăng tin và xem chi tiết trên màn hình 390px.

Đã kiểm tra bổ sung: mở trực tiếp bằng `file://`; đóng menu điện thoại và trả focus về nút menu; tiếp tục sử dụng trong bộ nhớ khi localStorage bị chặn; phục vụ dưới đường dẫn con `/demo/` và tải lại liên kết chi tiết (mô phỏng cách đặt tệp trên GitHub Pages).

Chưa chạy trực tiếp trên thiết bị iOS/Android, Firefox hoặc Safari; cần kiểm tra thêm nếu sử dụng các trình duyệt đó để báo cáo.

## Checklist kiểm tra lại

Trước khi bắt đầu, mở website và bấm **Khôi phục dữ liệu demo → Khôi phục demo**.

| # | Luồng | Thao tác và kết quả mong đợi |
| --- | --- | --- |
| 1 | Dữ liệu ban đầu | Có 20 tin, đủ 5 danh mục và 5 hình thức; tất cả tệp SVG tải thành công. |
| 2 | Tìm kiếm và kết hợp lọc | Nhập `Arduino`, chọn Linh kiện điện tử, Mua bán, Như mới → còn đúng 1 tin. Nhập `Vật lý` sau khi xóa bộ lọc → đúng 1 tin. Từ khóa không tồn tại → thông báo rỗng; Xóa bộ lọc → 20 tin. |
| 3 | Lọc và sắp xếp | Mua bán: 7; trao đổi: 3; cho thuê: 3; cho mượn: 3; cho tặng: 4. Danh mục sách: 4. Trong Mua bán, tăng dần bắt đầu ở HC-SR04 (20.000đ), giảm dần bắt đầu ở Casio (350.000đ). |
| 4 | Chi tiết | Mở Arduino → đúng tên, giá, mô tả, người đăng, URL `#resource/bk-001`. Escape đóng cửa sổ và trở về URL màn hình đang xem. |
| 5 | Yêu thích | Bấm trái tim → bộ đếm tăng, Tin đã lưu có tài nguyên. Tải lại vẫn còn. Bỏ lưu → danh sách trống và có nút khám phá. |
| 6 | Liên hệ | Khi chưa đăng nhập, bấm Liên hệ → cửa sổ tài khoản mẫu. Đăng nhập xong tiếp tục vào trò chuyện. Gửi lời nhắn → có tin của mình và phản hồi mẫu tự động. Đóng, tải lại và mở lại vẫn thấy hội thoại. |
| 7 | Tạo tin | Gửi form trống → trình duyệt yêu cầu tên. Nhập tên, giá 65.000đ, mô tả và chọn hình cảm biến → ảnh xem trước đổi; đăng xong chuyển tới Tin của tôi với 4 tin. Tổng tài nguyên tăng lên 21. |
| 8 | Chỉnh sửa và 5 hình thức | Sửa tin đã tạo lần lượt thành Cho thuê (12.000đ/tuần), Cho mượn, Cho tặng và Trao đổi. Giá bắt buộc chỉ ở mua bán/cho thuê; các hình thức còn lại lưu giá quy ước 0. Tải lại vẫn giữ thay đổi. |
| 9 | Hoàn tất và đăng lại | Đánh dấu đã giao dịch → có nhãn, Khám phá không còn tin. Tin của tôi vẫn có và có thể Đăng lại → xuất hiện trở lại trong Khám phá. |
| 10 | Hồ sơ và hiển thị nội dung | Đổi tên hồ sơ → tên ở góc trên và các tin của mình được cập nhật. Nội dung tên tin có ký tự HTML được hiển thị như văn bản, không thực thi hoặc tạo thẻ HTML. |
| 11 | Xóa tin | Hủy xác nhận → dữ liệu giữ nguyên. Xác nhận xóa → tin biến mất, bị gỡ khỏi mục yêu thích và hội thoại liên quan được xóa. |
| 12 | Đăng xuất và tiếp tục thao tác | Đăng xuất → Tin của tôi yêu cầu đăng nhập. Bấm Đăng tin mới, đăng nhập lại → tiếp tục vào form đăng tin. |
| 13 | Khôi phục | Hủy → giữ dữ liệu đã chỉnh. Xác nhận → trở về 20 tin, hồ sơ ban đầu, đăng xuất, xóa tin đã lưu và hội thoại demo. |
| 14 | Responsive | Tại 1440/1024/768/390/320px, trang không tràn ngang; lưới đổi số cột và thanh bên chuyển thành menu trên điện thoại. |
| 15 | Thao tác trên điện thoại | Mở menu → Tin của tôi → đăng nhập → tạo một tin cho tặng → mở chi tiết. Form và chi tiết không tràn ngang. Menu có thể đóng bằng nút X, vùng nền hoặc Escape. |
| 16 | URL và dữ liệu hỏng | Mở thẳng `#resource/bk-001` → chi tiết Arduino. ID không tồn tại → thông báo và quay về danh sách. Giá trị JSON hỏng ở khóa `bk-exchange-demo-v1` → lần tải sau có lại 20 tin mặc định. |
| 17 | Tính độc lập | Trong DevTools, Console không có lỗi ứng dụng; Network chỉ tải các tệp của website, không gọi API, font, ảnh hay dịch vụ bên thứ ba. |

## Kiểm tra nhanh trước buổi báo cáo

1. Mở đúng địa chỉ sẽ dùng trình diễn; dữ liệu ở các origin không đồng bộ.
2. Khôi phục demo, kiểm tra đủ 20 tin và đăng xuất.
3. Thử tìm `Arduino`, mở chi tiết và gửi một lời nhắn giả lập.
4. Thử tạo một tin cho tặng, sửa và xóa tin.
5. Tải lại để xác nhận localStorage hoạt động. Khôi phục demo lần cuối để chuẩn bị trình diễn.

Không dùng tên, số điện thoại, email hoặc nội dung cá nhân thật trong quá trình kiểm tra.
