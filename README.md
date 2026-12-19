# BK Exchange

Website MVP kết nối sinh viên Đại học Bách khoa Hà Nội để **mua bán, trao đổi, cho thuê, cho mượn và cho tặng** linh kiện, thiết bị, tài nguyên học tập và nghiên cứu.

Đây là **sản phẩm demo học phần Đổi mới sáng tạo và Khởi nghiệp**. Tài khoản, hồ sơ, tin đăng và hội thoại đều hư cấu. Không xác thực sinh viên, không gửi tin nhắn hoặc email ra ngoài, không thanh toán và không thực hiện giao dịch thật.

**Bản online:** [BK Exchange trên GitHub Pages](https://lmtot27.github.io/bk-exchange/).

## Chạy ngay

Mở trực tiếp `index.html` bằng Chrome, Edge, Firefox hoặc Safari phiên bản hiện đại. Không cần cài thư viện, chạy lệnh build hay cấu hình máy chủ.

Nếu muốn xem qua một địa chỉ localhost ổn định, chạy máy chủ **phục vụ tệp tĩnh** tùy chọn từ thư mục dự án:

```sh
python -m http.server 4173
```

Sau đó truy cập `http://localhost:4173`. Đây chỉ là cách phục vụ HTML/CSS/JS, ứng dụng không có backend.

Website có sẵn 20 tài nguyên ngay lần mở đầu. Trên màn hình nhỏ, dùng nút menu ở góc trên bên trái để mở thanh điều hướng.

## Tính năng

- 20 tài nguyên, 5 danh mục và đủ 5 hình thức kết nối.
- Tìm kiếm theo tên, mô tả, danh mục, địa điểm và người đăng; kết hợp bộ lọc danh mục, tình trạng, hình thức.
- Sắp xếp theo thời gian hoặc giá. Tin miễn phí/trao đổi có giá quy ước bằng 0 khi sắp xếp.
- Chi tiết tài nguyên, thông tin người đăng và hình minh họa SVG trong dự án.
- Lưu/bỏ lưu yêu thích; xem tại **Tin đã lưu** mà không cần đăng nhập.
- Đăng nhập một chạm bằng hồ sơ sinh viên mẫu, chỉnh sửa hồ sơ, đăng xuất.
- Đăng tin, chỉnh sửa, xóa có xác nhận; đánh dấu đã giao dịch và đăng lại.
- Liên hệ bằng hộp trò chuyện giả lập, nhận phản hồi mẫu tự động và xem lại hội thoại.
- Lưu trạng thái trong `localStorage`; có xác nhận trước khi khôi phục dữ liệu demo.
- Responsive, cửa sổ có thể đóng bằng Escape, nhãn điều khiển và phím `/` để tập trung vào ô tìm kiếm.

## Kịch bản trình diễn khoảng 5 phút

1. Tại **Khám phá**, tìm `Arduino`, chọn **Mua bán** hoặc thử lọc theo danh mục. Bấm **Xóa bộ lọc** để trở về danh sách.
2. Mở **Arduino Uno R3 + cáp USB**, xem chi tiết, bấm trái tim. Đóng cửa sổ và mở **Tin đã lưu** để kiểm tra.
3. Mở lại tài nguyên, bấm **Liên hệ người đăng** → **Tiếp tục với tài khoản demo**. Gửi một lời nhắn mẫu để thấy phản hồi tự động. Không có người nhận thật.
4. Mở **Tin của tôi**: hồ sơ demo có sẵn 3 tin do mình đăng. Bấm **Đăng tin mới**, nhập nội dung mẫu, chọn hình minh họa và lưu. Với mua bán/cho thuê, giá phải từ 1.000đ, theo bước 1.000đ.
5. Sửa tin vừa tạo, đổi hình thức sang **Cho tặng** hoặc **Trao đổi**. Giá sẽ được bỏ tự động. Đánh dấu **Đã giao dịch**; tin biến mất khỏi Khám phá nhưng vẫn nằm trong Tin của tôi. Bấm **Đăng lại** nếu muốn tiếp tục trình diễn.
6. Bấm tên tài khoản ở góc trên để chỉnh sửa hồ sơ. Tên mới được áp dụng trên toàn bộ tin của tài khoản demo. Thử xóa tin và xác nhận.
7. Tải lại trang để kiểm tra dữ liệu đã lưu. Cuối cùng, dùng **Khôi phục dữ liệu demo** ở cuối thanh bên để trở lại trạng thái ban đầu.

Nếu hủy cửa sổ đăng nhập, thao tác đang chờ cũng được hủy. Đăng nhập thành công sẽ tiếp tục thao tác đăng tin hoặc liên hệ vừa chọn.

## Triển khai GitHub Pages

1. Tạo repository GitHub, ví dụ `bk-exchange`. Với GitHub Free, dùng repository public.
2. Đưa `index.html`, `styles.css`, `data.js`, `app.js`, thư mục `assets/` và `.nojekyll` vào **gốc repository**, trên nhánh `main`. Có thể kèm `README.md` và `TESTING.md`.
3. Trong repository, mở **Settings → Pages**.
4. Tại **Build and deployment → Source**, chọn **Deploy from a branch**.
5. Chọn nhánh **main**, thư mục **/(root)**, bấm **Save**.
6. Chờ GitHub hoàn tất deployment; địa chỉ website xuất hiện trong trang Pages. Địa chỉ thông thường: `https://<ten-tai-khoan>.github.io/bk-exchange/`.

Không cần workflow tự viết, Node.js hay bước build. Toàn bộ đường dẫn CSS, JavaScript và ảnh là đường dẫn tương đối, chạy được dưới đường dẫn con của repository. Điều hướng dùng hash (`#favorites`, `#mine`, `#resource/bk-001`) nên tải lại liên kết chi tiết không cần cấu hình chuyển hướng.

Tham khảo: [GitHub Docs — cấu hình nguồn xuất bản GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Cấu trúc mã nguồn

```text
index.html       Khung giao diện, điều hướng và biểu tượng SVG
styles.css       Giao diện và các điểm responsive
data.js          Danh mục, hồ sơ hư cấu, bộ dữ liệu 20 tài nguyên
app.js           Tìm kiếm, lọc, quản lý tin, hồ sơ và hội thoại demo
assets/          14 tệp SVG tự tạo, không tải ảnh/font từ dịch vụ ngoài
.nojekyll        Cho phép phục vụ trực tiếp các tệp tĩnh trên GitHub Pages
README.md        Hướng dẫn chạy và triển khai
TESTING.md       Các luồng kiểm thử và cách kiểm tra lại
```

Muốn đổi tài nguyên mẫu, sửa `samples` trong `data.js`. Các giá trị hợp lệ cho danh mục, hình thức và hình minh họa được khai báo ngay phía trên. Sau khi chỉnh dữ liệu gốc, bấm **Khôi phục dữ liệu demo** để thay dữ liệu đang lưu bằng mẫu mới.

Giao diện sử dụng bento grid, các panel bo góc không viền, nền trắng và bảng màu đỏ Bách khoa – vàng. Trong `styles.css`, chỉnh `--primary`, `--yellow` để đổi màu; chỉnh `--panel-shadow` và `--raised-shadow` để thay độ nổi của panel bằng CSS `box-shadow`.

Bố cục tìm kiếm/danh mục và phân cấp chữ được tham khảo từ [Chợ Tốt](https://www.chotot.com/do-dien-tu) và [Vinted](https://www.vinted.com/). Dùng font hệ thống Segoe UI/Helvetica/Arial để hỗ trợ tiếng Việt và không tải font ngoài: ô tìm kiếm 16px, menu 14px, tên tài nguyên 16px, giá 22px trên desktop; tên 14px, giá 18px trên điện thoại. Các menu chọn dùng chung giao diện bo góc, nền trắng, lựa chọn màu đỏ, hỗ trợ bàn phím và thanh cuộn ngắn không ray. Mục sắp xếp có panel riêng; thẻ tài nguyên nâng nhẹ, tăng bóng và hiện “Xem chi tiết” khi hover, đồng thời có thể mở chi tiết bằng cách bấm vào phần nội dung thẻ.

## Dữ liệu và giới hạn demo

- Chỉ sử dụng HTML, CSS, Vanilla JavaScript và API trình duyệt. Không dùng framework, database, CDN, analytics, font ngoài hay API bên thứ ba.
- Dữ liệu nằm dưới khóa `bk-exchange-demo-v1` trong `localStorage`. Tin đăng, danh sách yêu thích, hồ sơ, đăng nhập và hội thoại tồn tại qua các lần tải lại trên cùng trình duyệt/origin.
- Các thiết bị, trình duyệt và địa chỉ website khác nhau **không chia sẻ dữ liệu**. Bản trên localhost và bản GitHub Pages có trạng thái độc lập. Với `file://`, cách lưu phụ thuộc trình duyệt; dùng localhost hoặc GitHub Pages nếu cần trình diễn việc lưu dữ liệu ổn định.
- Nếu trình duyệt chặn lưu trữ, ứng dụng vẫn chạy trong bộ nhớ và thông báo không thể lưu. Trạng thái sẽ mất khi tải lại. Dữ liệu sai cấu trúc được thay bằng bộ mẫu khi khởi động.
- Tin hoàn tất được ẩn khỏi Khám phá. Nếu đã lưu yêu thích, tin vẫn xuất hiện trong Tin đã lưu với nhãn **Đã giao dịch** và không thể liên hệ.
- Một hồ sơ demo duy nhất; không có phân quyền hay bảo mật tài khoản thực tế. Chỉ dùng dữ liệu hư cấu. Email mẫu thuộc miền `.invalid`, không nhận thư.
- Hình ảnh là **minh họa**, không phải ảnh chụp sản phẩm hay cam kết về tài nguyên thực tế.
- **Khôi phục dữ liệu demo** chỉ thay trạng thái BK Exchange, không xóa dữ liệu của ứng dụng khác trên cùng origin.

Các luồng kiểm thử được ghi tại [TESTING.md](TESTING.md).
