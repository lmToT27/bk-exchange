/* Dữ liệu hoàn toàn hư cấu, dùng cho bản trình diễn BK Exchange. */
window.BK_DATA = (() => {
  const categories = [
    { id: 'components', name: 'Linh kiện điện tử', icon: 'chip' },
    { id: 'equipment', name: 'Thiết bị & dụng cụ', icon: 'tool' },
    { id: 'books', name: 'Giáo trình & tài liệu', icon: 'book' },
    { id: 'projects', name: 'Đồ án & mô hình', icon: 'layers' },
    { id: 'supplies', name: 'Vật tư học tập', icon: 'pencil' },
  ];
  const types = [
    { id: 'all', name: 'Tất cả' },
    { id: 'sell', name: 'Mua bán', icon: 'box' },
    { id: 'exchange', name: 'Trao đổi', icon: 'swap' },
    { id: 'rent', name: 'Cho thuê', icon: 'clock' },
    { id: 'borrow', name: 'Cho mượn', icon: 'book' },
    { id: 'gift', name: 'Cho tặng', icon: 'gift' },
  ];
  const conditions = { new: 'Mới / chưa sử dụng', 'like-new': 'Như mới', used: 'Đã qua sử dụng' };
  const illustrations = [
    { id: 'arduino', name: 'Mạch Arduino' }, { id: 'books', name: 'Giáo trình' },
    { id: 'meter', name: 'Đồng hồ đo' }, { id: 'raspberry', name: 'Máy tính nhúng' },
    { id: 'solder', name: 'Trạm hàn' }, { id: 'components', name: 'Bộ linh kiện' },
    { id: 'robot', name: 'Mô hình robot' }, { id: 'tools', name: 'Bộ dụng cụ' },
    { id: 'scope', name: 'Thiết bị đo' }, { id: 'calculator', name: 'Máy tính cầm tay' },
    { id: 'notebook', name: 'Vở & vật tư' }, { id: 'sensor', name: 'Cảm biến' },
  ];
  const demoProfile = { id: 'student-demo', name: 'Nguyễn Minh Anh', studentId: '20240001', faculty: 'Điện – Điện tử', year: 'K69', email: 'minhanh.demo@example.invalid', bio: 'Thích mày mò điện tử và kết nối với những người cùng đam mê.' };
  const people = [
    { id: 'p1', name: 'Trần Hoàng Nam', faculty: 'Điện – Điện tử', year: 'K67' },
    { id: 'p2', name: 'Lê Thu Hà', faculty: 'Cơ khí', year: 'K68' },
    { id: 'p3', name: 'Phạm Đức Minh', faculty: 'CNTT & Truyền thông', year: 'K68' },
    demoProfile,
    { id: 'p5', name: 'Vũ Quỳnh Chi', faculty: 'Vật liệu', year: 'K69' },
    { id: 'p6', name: 'Đỗ Trung Kiên', faculty: 'Điện – Điện tử', year: 'K67' },
  ];
  // [Tên, danh mục, hình thức, giá, tình trạng, hình minh họa, người đăng, địa điểm, mô tả]
  const samples = [
    ['Arduino Uno R3 + cáp USB', 'components', 'sell', 120000, 'like-new', 'arduino', 0, 'Thư viện Tạ Quang Bửu', 'Arduino Uno R3 còn hoạt động tốt, đã dùng cho một đồ án nhỏ. Kèm cáp USB, đầy đủ chân cắm. Phù hợp để bắt đầu học lập trình vi điều khiển. Có thể gặp tại thư viện để xem và kiểm tra mạch.'],
    ['Bộ giáo trình Giải tích I & II', 'books', 'gift', 0, 'used', 'books', 1, 'Nhà D3', 'Mình tặng lại bộ giáo trình Giải tích I và II cho các bạn khóa sau. Sách đủ trang, có ghi chú bằng bút chì ở một số bài. Hy vọng sách tiếp tục đồng hành cùng một bạn Bách khoa!'],
    ['Đồng hồ vạn năng DT-830B', 'equipment', 'rent', 15000, 'like-new', 'meter', 5, 'Nhà C1', 'Đồng hồ đo điện áp, điện trở và dòng điện một chiều. Kèm hai que đo và pin. Phù hợp cho các buổi thực hành hoặc làm đồ án ngắn ngày. Thời gian thuê có thể trao đổi thêm.'],
    ['Raspberry Pi 4 Model B · 4GB', 'components', 'exchange', 0, 'like-new', 'raspberry', 3, 'Nhà B1', 'Raspberry Pi 4 RAM 4GB, chạy ổn định. Có tản nhiệt và hộp bảo vệ. Muốn đổi lấy bộ ESP32 và cảm biến tương đương để làm dự án IoT. Có thể thảo luận phương án trao đổi khác.'],
    ['Trạm hàn mini T12', 'equipment', 'borrow', 0, 'used', 'solder', 0, 'Ký túc xá B5', 'Trạm hàn T12 có thể điều chỉnh nhiệt độ, kèm mũi hàn và giá đỡ. Mình chưa dùng trong tuần này nên cho các bạn mượn làm đồ án. Nhắn mình thời gian bạn cần và giữ gìn dụng cụ giúp mình nhé.'],
    ['Kit linh kiện điện tử cơ bản', 'components', 'sell', 85000, 'new', 'components', 2, 'Nhà C9', 'Bộ linh kiện gồm điện trở, LED nhiều màu, tụ điện, nút nhấn, breadboard và dây jumper. Tất cả chưa sử dụng, được chia trong hộp nhỏ. Phù hợp thực hành nhập môn điện tử.'],
    ['Giáo trình Vật lý đại cương', 'books', 'sell', 45000, 'used', 'books', 4, 'Thư viện Tạ Quang Bửu', 'Giáo trình Vật lý đại cương tập 1 và tập 2. Bìa hơi cũ nhưng nội dung đầy đủ, có đánh dấu các công thức cần nhớ. Nhượng lại cho bạn nào cần để học kỳ tới.'],
    ['Robot dò line 2 bánh', 'projects', 'exchange', 0, 'used', 'robot', 5, 'Nhà C1', 'Mô hình robot dò line 2 bánh, dùng Arduino, driver L298N và cảm biến hồng ngoại. Đã chạy thử thành công. Muốn đổi lấy linh kiện hoặc mô hình khác để tiếp tục học hỏi.'],
    ['Bộ tua vít chính xác 24 đầu', 'equipment', 'borrow', 0, 'like-new', 'tools', 1, 'Nhà D3', 'Bộ tua vít nhỏ để tháo lắp máy tính, thiết bị điện tử và mô hình. Đủ 24 đầu vít, hộp đóng gọn. Cho mượn ngắn ngày trong khuôn viên trường.'],
    ['Module WiFi ESP32 DevKit V1', 'components', 'sell', 95000, 'new', 'arduino', 2, 'Nhà B1', 'ESP32 DevKit V1, 30 chân, hỗ trợ WiFi và Bluetooth. Mình đặt dư cho đồ án nên nhượng lại một mạch chưa dùng. Có thể cùng kiểm tra kết nối USB khi gặp.'],
    ['Máy hiện sóng mini DSO138', 'equipment', 'rent', 25000, 'like-new', 'scope', 3, 'Nhà C9', 'Máy hiện sóng mini để quan sát tín hiệu cơ bản, phù hợp học tập và thực hành. Kèm nguồn và dây đo. Có thể thuê theo ngày, mình sẽ hướng dẫn các thao tác sử dụng cơ bản.'],
    ['Máy tính Casio fx-580VN X', 'equipment', 'sell', 350000, 'like-new', 'calculator', 0, 'Thư viện Tạ Quang Bửu', 'Máy tính Casio fx-580VN X sử dụng tốt, phím rõ và màn hình không lỗi. Kèm nắp bảo vệ. Mình có máy khác nên nhượng lại cho bạn cần.'],
    ['Vở ô ly & giấy vẽ kỹ thuật A3', 'supplies', 'gift', 0, 'new', 'notebook', 4, 'Nhà D3', 'Gồm 3 quyển vở ô ly mới và một tập giấy A3 dùng vẽ kỹ thuật. Mình không còn dùng đến nên gửi tặng bạn cần. Có thể nhận riêng vở hoặc giấy.'],
    ['Cảm biến siêu âm HC-SR04', 'components', 'sell', 20000, 'new', 'sensor', 5, 'Nhà C1', 'Cảm biến đo khoảng cách siêu âm HC-SR04, còn mới. Phù hợp làm robot tránh vật cản hoặc dự án đo mức nước. Có sẵn dây jumper đi kèm.'],
    ['Cấu trúc dữ liệu & giải thuật', 'books', 'borrow', 0, 'used', 'books', 2, 'Nhà B1', 'Sách tham khảo về cấu trúc dữ liệu và giải thuật, có ví dụ C/C++. Cho mượn trong 2 tuần để ôn tập. Có một số ghi chú ở lề giúp bạn dễ theo dõi hơn.'],
    ['Mô hình cánh tay robot 4 bậc', 'projects', 'rent', 40000, 'used', 'robot', 1, 'Nhà C7', 'Cánh tay robot 4 bậc tự do với servo SG90, điều khiển bằng Arduino. Phù hợp minh họa môn học hoặc thử nghiệm thuật toán. Kèm mạch điều khiển và nguồn cấp.'],
    ['Bộ dây jumper & breadboard', 'components', 'gift', 0, 'used', 'components', 0, 'Ký túc xá B5', 'Một breadboard 830 lỗ và khoảng 40 dây jumper còn dùng tốt. Mình đã hoàn thành đồ án nên tặng lại. Mong đồ dùng sẽ giúp được các bạn đang bắt đầu học điện tử.'],
    ['Bộ dụng cụ vẽ kỹ thuật', 'supplies', 'exchange', 0, 'like-new', 'notebook', 3, 'Nhà B1', 'Gồm thước T, ê ke, compa và thước tỷ lệ. Đã dùng một học kỳ, còn đầy đủ. Muốn đổi lấy giáo trình Cơ học kỹ thuật hoặc tài liệu tiếng Anh chuyên ngành.'],
    ['Giáo trình Tiếng Anh kỹ thuật', 'books', 'gift', 0, 'used', 'books', 4, 'Thư viện Tạ Quang Bửu', 'Giáo trình tiếng Anh dành cho sinh viên kỹ thuật. Có ghi chú từ vựng và một số bài tập đã làm. Tặng bạn nào cần học thêm từ vựng chuyên ngành.'],
    ['Module điều khiển động cơ L298N', 'components', 'sell', 30000, 'like-new', 'sensor', 5, 'Nhà C9', 'Module L298N điều khiển hai động cơ DC hoặc một động cơ bước. Đã thử hoạt động, còn đủ cầu nối. Thích hợp cho đồ án robot, xe điều khiển từ xa.'],
  ];
  function createResources() {
    const now = Date.now();
    return samples.map((item, index) => ({
      id: `bk-${String(index + 1).padStart(3, '0')}`,
      title: item[0], category: item[1], type: item[2], price: item[3], condition: item[4],
      image: item[5], owner: { ...people[item[6]] }, location: item[7], description: item[8],
      rentUnit: 'ngày', status: 'available', createdAt: now - index * 3 * 3600000,
    }));
  }
  return { categories, types, conditions, illustrations, demoProfile, createResources };
})();
