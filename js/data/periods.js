/* =====================================================================
 * periods.js — Các giai đoạn lịch sử lớn (dùng cho thanh chọn giai đoạn)
 * start/end: "YYYY" hoặc "YYYY-MM-DD"; năm âm = TCN. end là mốc KẾT THÚC
 * (không bao gồm). Một giai đoạn có thể chứa nhiều thực thể song song.
 * ===================================================================== */
VNH.addPeriods([
  { id: 'hung-vuong', name: 'Thời kỳ Hùng Vương – Văn Lang', shortName: 'Hùng Vương – Văn Lang', start: '-2879', end: '-257', label: 'Truyền thuyết – 258 TCN',
    description: 'Truyền thuyết Hồng Bàng thị (Toàn thư chép khởi đầu năm Nhâm Tuất, 2879 TCN) và nền văn hóa khảo cổ Phùng Nguyên – Đồng Đậu – Gò Mun – Đông Sơn.' },
  { id: 'au-lac', name: 'Thời kỳ Âu Lạc', shortName: 'Âu Lạc', start: '-257', end: '-179', label: '257 – khoảng 179 TCN',
    description: 'Nhà nước Âu Lạc của An Dương Vương; niên đại kết thúc còn khác nhau giữa Toàn thư (208 TCN) và nhiều nhà nghiên cứu (khoảng 179 TCN).' },
  { id: 'bac-thuoc', name: 'Thời kỳ Bắc thuộc và các cuộc khởi nghĩa', shortName: 'Bắc thuộc', start: '-179', end: '905', label: '179 TCN – 905',
    description: 'Thời kỳ các triều đại phương Bắc đặt chính quyền đô hộ, xen kẽ các cuộc khởi nghĩa: Hai Bà Trưng, Bà Triệu, Lý Bí – Vạn Xuân, Mai Thúc Loan, Phùng Hưng…' },
  { id: 'tu-chu', name: 'Thời kỳ tự chủ trước Ngô Quyền', shortName: 'Tự chủ (Khúc – Dương)', start: '905', end: '939', label: '905 – 938',
    description: 'Họ Khúc, Dương Đình Nghệ giành quyền tự chủ; chiến thắng Bạch Đằng năm 938.' },
  { id: 'ngo-dinh-le', name: 'Ngô – Đinh – Tiền Lê', shortName: 'Ngô – Đinh – Tiền Lê', start: '939', end: '1009', label: '939 – 1009' },
  { id: 'ly', name: 'Nhà Lý', shortName: 'Nhà Lý', start: '1009', end: '1225', label: '1009 – 1225' },
  { id: 'tran', name: 'Nhà Trần', shortName: 'Nhà Trần', start: '1225', end: '1400', label: '1225 – 1400' },
  { id: 'ho-minh', name: 'Nhà Hồ và thời kỳ thuộc Minh', shortName: 'Hồ – thuộc Minh', start: '1400', end: '1428', label: '1400 – 1427' },
  { id: 'le-so', name: 'Nhà Hậu Lê (Lê sơ)', shortName: 'Lê sơ', start: '1428', end: '1527', label: '1428 – 1527' },
  { id: 'mac-nam-bac', name: 'Nhà Mạc và Nam – Bắc triều', shortName: 'Mạc – Nam Bắc triều', start: '1527', end: '1592', label: '1527 – 1592' },
  { id: 'trinh-nguyen', name: 'Trịnh – Nguyễn phân tranh', shortName: 'Trịnh – Nguyễn', start: '1592', end: '1771', label: '1592 – 1771' },
  { id: 'tay-son', name: 'Phong trào Tây Sơn', shortName: 'Tây Sơn', start: '1771', end: '1802', label: '1771 – 1802' },
  { id: 'nguyen', name: 'Nhà Nguyễn (trước khi Pháp xâm lược)', shortName: 'Nhà Nguyễn', start: '1802', end: '1858-09-01', label: '1802 – 1858' },
  { id: 'phap-thuoc', name: 'Pháp xâm lược, đô hộ và các phong trào yêu nước', shortName: 'Pháp thuộc', start: '1858-09-01', end: '1945-08-01', label: '1858 – 1945',
    description: 'Từ cuộc tấn công Đà Nẵng (1858) đến trước Tổng khởi nghĩa tháng Tám 1945; gồm các phong trào yêu nước đầu thế kỷ XX và sự thành lập Đảng Cộng sản Việt Nam (1930).' },
  { id: '1945-1954', name: 'Cách mạng tháng Tám và kháng chiến chống Pháp', shortName: '1945 – 1954', start: '1945-08-01', end: '1954-07-08', label: '1945 – 1954' },
  { id: '1954-1975', name: 'Giai đoạn 1954 – 1975: các chính quyền cùng tồn tại', shortName: '1954 – 1975', start: '1954-07-08', end: '1975-05-01', label: '1954 – 1975',
    description: 'Sau Hiệp định Genève: Việt Nam Dân chủ Cộng hòa ở miền Bắc; Quốc gia Việt Nam rồi Việt Nam Cộng hòa ở miền Nam; Mặt trận Dân tộc Giải phóng và Chính phủ Cách mạng Lâm thời.' },
  { id: '1975-nay', name: 'Thống nhất, Đổi mới và hội nhập', shortName: '1975 – nay', start: '1975-05-01', end: null, label: '1975 – nay' },
]);
