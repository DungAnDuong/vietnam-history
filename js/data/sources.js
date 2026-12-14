/* =====================================================================
 * sources.js — Danh mục nguồn tham khảo
 * ---------------------------------------------------------------------
 * Mỗi bản ghi sự kiện/nhân vật/thực thể dẫn nguồn bằng { ref: '<id>', note, locator }.
 * - title, author, publisher, year: thông tin thư mục của tài liệu.
 * - url: CHỈ ghi khi là địa chỉ chính thức, ổn định. Không tự tạo đường dẫn.
 * - kind: loại nguồn (Chính sử, Thư tịch cổ, Văn kiện, Khảo cổ học, Nghiên cứu, Hồi ký…)
 * ===================================================================== */
VNH.addSources({
  /* ---------- Chính sử & thư tịch cổ Việt Nam ---------- */
  toanthu: {
    kind: 'Chính sử',
    title: 'Đại Việt sử ký toàn thư',
    author: 'Lê Văn Hưu, Phan Phu Tiên, Ngô Sĩ Liên và các sử thần triều Lê',
    publisher: 'Bản dịch của Viện Khoa học Xã hội Việt Nam (dịch 1985–1992) theo bản in Nội các quan bản 1697; NXB Khoa học Xã hội, Hà Nội',
    year: '1993',
    description: 'Bộ quốc sử biên niên chủ yếu của Việt Nam thời trung đại. Bản điện tử của bản dịch này có trong thư mục gốc dự án (Dai Viet Su Ky Toan Thu.pdf).',
  },
  cuongmuc: {
    kind: 'Chính sử',
    title: 'Khâm định Việt sử thông giám cương mục',
    author: 'Quốc sử quán triều Nguyễn (biên soạn 1856–1881)',
    publisher: 'Viện Sử học dịch (1957–1960); NXB Giáo dục, Hà Nội',
    year: '1998',
    description: 'Bộ sử biên niên do triều Nguyễn biên soạn, có các lời "cẩn án" khảo chứng. Bản điện tử có trong thư mục gốc dự án (kdvstgcm.pdf).',
  },
  vietsuluoc: {
    kind: 'Thư tịch cổ',
    title: 'Việt sử lược',
    author: 'Khuyết danh (thời Trần, thế kỷ XIV)',
    publisher: 'Trần Quốc Vượng dịch; NXB Văn Sử Địa, Hà Nội',
    year: '1960',
  },
  linhnam: {
    kind: 'Thư tịch cổ – truyền thuyết',
    title: 'Lĩnh Nam chích quái',
    author: 'Tương truyền Trần Thế Pháp soạn (thế kỷ XIV); Vũ Quỳnh, Kiều Phú hiệu đính (thế kỷ XV)',
    year: 'thế kỷ XIV–XV',
    description: 'Tập truyện dân gian, truyền thuyết (Hồng Bàng thị truyện, Đổng Thiên Vương, Kim Quy…). Là nguồn truyền thuyết, không phải sử liệu xác thực.',
  },
  dainamthucluc: {
    kind: 'Chính sử',
    title: 'Đại Nam thực lục',
    author: 'Quốc sử quán triều Nguyễn',
    publisher: 'Viện Sử học dịch; NXB Giáo dục, Hà Nội',
    year: '2002–2007 (10 tập)',
  },
  phubientapluc: {
    kind: 'Thư tịch cổ',
    title: 'Phủ biên tạp lục',
    author: 'Lê Quý Đôn',
    year: '1776',
  },
  hoangle: {
    kind: 'Tiểu thuyết lịch sử – thư tịch cổ',
    title: 'Hoàng Lê nhất thống chí',
    author: 'Ngô gia văn phái',
    year: 'cuối thế kỷ XVIII – đầu thế kỷ XIX',
    description: 'Tác phẩm chương hồi viết về giai đoạn cuối Lê – Trịnh, Tây Sơn; có giá trị tham khảo nhưng là văn bản văn học.',
  },
  binhngodaicao: {
    kind: 'Văn bản lịch sử',
    title: 'Bình Ngô đại cáo',
    author: 'Nguyễn Trãi',
    year: '1428',
    description: 'Văn bản tuyên cáo kết thúc kháng chiến chống Minh, được chép trong Toàn thư và Ức Trai tập.',
  },

  /* ---------- Thư tịch Trung Hoa ---------- */
  suky: {
    kind: 'Thư tịch cổ Trung Hoa',
    title: 'Sử ký (Shiji), quyển 113 "Nam Việt liệt truyện"',
    author: 'Tư Mã Thiên',
    year: 'khoảng 91 TCN',
  },
  hanthu: {
    kind: 'Thư tịch cổ Trung Hoa',
    title: 'Hán thư (Hanshu), "Địa lý chí" và "Tây Nam Di Lưỡng Việt Triều Tiên truyện"',
    author: 'Ban Cố',
    year: 'thế kỷ I',
  },
  hauhanthu: {
    kind: 'Thư tịch cổ Trung Hoa',
    title: 'Hậu Hán thư (Hou Hanshu), "Mã Viện liệt truyện" (quyển 24) và "Nam Man Tây Nam Di liệt truyện" (quyển 86)',
    author: 'Phạm Diệp',
    year: 'thế kỷ V',
  },
  thuykinhchu: {
    kind: 'Thư tịch cổ Trung Hoa',
    title: 'Thủy kinh chú (Shuijing zhu)',
    author: 'Lịch Đạo Nguyên',
    year: 'đầu thế kỷ VI',
    description: 'Dẫn lại Giao Châu ngoại vực ký về Lạc vương, Lạc hầu, Lạc tướng và việc Thục vương tử chiếm đất Lạc.',
  },

  /* ---------- Khảo cổ học ---------- */
  dongson: {
    kind: 'Khảo cổ học',
    title: 'Văn hóa Đông Sơn ở Việt Nam',
    author: 'Hà Văn Tấn (chủ biên)',
    publisher: 'NXB Khoa học Xã hội, Hà Nội',
    year: '1994',
  },
  khaocohoc2: {
    kind: 'Khảo cổ học',
    title: 'Khảo cổ học Việt Nam, tập II: Thời đại Kim khí Việt Nam',
    author: 'Hà Văn Tấn (chủ biên), Viện Khảo cổ học',
    publisher: 'NXB Khoa học Xã hội, Hà Nội',
    year: '1999',
  },
  namkim2015: {
    kind: 'Khảo cổ học',
    title: 'The Origins of Ancient Vietnam',
    author: 'Nam C. Kim',
    publisher: 'Oxford University Press',
    year: '2015',
    description: 'Nghiên cứu khảo cổ học về Cổ Loa và sự hình thành nhà nước sơ khai ở đồng bằng sông Hồng.',
  },

  /* ---------- Công trình nghiên cứu tổng quát ---------- */
  lsvn: {
    kind: 'Nghiên cứu',
    title: 'Lịch sử Việt Nam (bộ 15 tập)',
    author: 'Viện Sử học – Viện Hàn lâm Khoa học Xã hội Việt Nam (Trần Đức Cường tổng chủ biên)',
    publisher: 'NXB Khoa học Xã hội, Hà Nội',
    year: '2017',
  },
  vnsuluoc: {
    kind: 'Nghiên cứu',
    title: 'Việt Nam sử lược',
    author: 'Trần Trọng Kim',
    year: 'xuất bản lần đầu 1920',
  },
  taylor1983: {
    kind: 'Nghiên cứu',
    title: 'The Birth of Vietnam',
    author: 'Keith Weller Taylor',
    publisher: 'University of California Press',
    year: '1983',
  },
  taylor2013: {
    kind: 'Nghiên cứu',
    title: 'A History of the Vietnamese',
    author: 'K. W. Taylor',
    publisher: 'Cambridge University Press',
    year: '2013',
  },
  litana1998: {
    kind: 'Nghiên cứu',
    title: 'Nguyễn Cochinchina: Southern Vietnam in the Seventeenth and Eighteenth Centuries',
    author: 'Li Tana',
    publisher: 'Southeast Asia Program, Cornell University',
    year: '1998',
  },
  dutton2006: {
    kind: 'Nghiên cứu',
    title: 'The Tây Sơn Uprising: Society and Rebellion in Eighteenth-Century Vietnam',
    author: 'George E. Dutton',
    publisher: "University of Hawai'i Press",
    year: '2006',
  },
  brocheux2009: {
    kind: 'Nghiên cứu',
    title: 'Indochina: An Ambiguous Colonization, 1858–1954',
    author: 'Pierre Brocheux, Daniel Hémery',
    publisher: 'University of California Press',
    year: '2009',
  },
  marr1971: {
    kind: 'Nghiên cứu',
    title: 'Vietnamese Anticolonialism, 1885–1925',
    author: 'David G. Marr',
    publisher: 'University of California Press',
    year: '1971',
  },
  marr1995: {
    kind: 'Nghiên cứu',
    title: 'Vietnam 1945: The Quest for Power',
    author: 'David G. Marr',
    publisher: 'University of California Press',
    year: '1995',
  },
  duiker2000: {
    kind: 'Nghiên cứu',
    title: 'Ho Chi Minh: A Life',
    author: 'William J. Duiker',
    publisher: 'Hyperion',
    year: '2000',
  },
  quinnjudge2002: {
    kind: 'Nghiên cứu',
    title: 'Ho Chi Minh: The Missing Years, 1919–1941',
    author: 'Sophie Quinn-Judge',
    publisher: 'University of California Press',
    year: '2002',
  },
  karnow1983: {
    kind: 'Nghiên cứu',
    title: 'Vietnam: A History',
    author: 'Stanley Karnow',
    publisher: 'Viking Press',
    year: '1983',
  },
  kahin1986: {
    kind: 'Nghiên cứu',
    title: 'Intervention: How America Became Involved in Vietnam',
    author: 'George McT. Kahin',
    publisher: 'Alfred A. Knopf',
    year: '1986',
  },
  hammer1987: {
    kind: 'Nghiên cứu',
    title: 'A Death in November: America in Vietnam, 1963',
    author: 'Ellen J. Hammer',
    publisher: 'E. P. Dutton',
    year: '1987',
  },
  catton2002: {
    kind: 'Nghiên cứu',
    title: "Diem's Final Failure: Prelude to America's War in Vietnam",
    author: 'Philip E. Catton',
    publisher: 'University Press of Kansas',
    year: '2002',
  },
  miller2013: {
    kind: 'Nghiên cứu',
    title: 'Misalliance: Ngo Dinh Diem, the United States, and the Fate of South Vietnam',
    author: 'Edward Miller',
    publisher: 'Harvard University Press',
    year: '2013',
  },

  /* ---------- Hồi ký ---------- */
  trantvandon1978: {
    kind: 'Hồi ký',
    title: 'Our Endless War: Inside Vietnam',
    author: 'Trần Văn Đôn (tướng VNCH, một trong những người tổ chức đảo chính 1963)',
    publisher: 'Presidio Press',
    year: '1978',
    description: 'Hồi ký của người trong cuộc — cần đối chiếu với các nguồn khác.',
  },

  /* ---------- Văn kiện, văn bản chính thức ---------- */
  vankiendang2: {
    kind: 'Văn kiện',
    title: 'Văn kiện Đảng Toàn tập, tập 2 (1930)',
    author: 'Đảng Cộng sản Việt Nam',
    publisher: 'NXB Chính trị Quốc gia, Hà Nội',
    year: '1998',
  },
  vankiendang: {
    kind: 'Văn kiện',
    title: 'Văn kiện Đảng Toàn tập (bộ nhiều tập)',
    author: 'Đảng Cộng sản Việt Nam',
    publisher: 'NXB Chính trị Quốc gia, Hà Nội',
    year: '1998–2018',
  },
  vankiendh6: {
    kind: 'Văn kiện',
    title: 'Văn kiện Đại hội đại biểu toàn quốc lần thứ VI',
    author: 'Đảng Cộng sản Việt Nam',
    publisher: 'NXB Sự thật, Hà Nội',
    year: '1987',
  },
  hcmtoantap: {
    kind: 'Văn kiện',
    title: 'Hồ Chí Minh Toàn tập (15 tập)',
    author: 'Hồ Chí Minh',
    publisher: 'NXB Chính trị Quốc gia – Sự thật, Hà Nội',
    year: '2011',
  },
  tuyenngon1945: {
    kind: 'Văn bản chính thức',
    title: 'Tuyên ngôn Độc lập nước Việt Nam Dân chủ Cộng hòa (2/9/1945)',
    author: 'Chủ tịch Hồ Chí Minh',
    description: 'In trong Hồ Chí Minh Toàn tập, tập 4.',
  },
  hienphap1946: { kind: 'Văn bản chính thức', title: 'Hiến pháp nước Việt Nam Dân chủ Cộng hòa năm 1946', author: 'Quốc hội khóa I (thông qua ngày 9/11/1946)' },
  hienphap1959: { kind: 'Văn bản chính thức', title: 'Hiến pháp nước Việt Nam Dân chủ Cộng hòa năm 1959', author: 'Quốc hội khóa I (thông qua ngày 31/12/1959)' },
  hienphap1980: { kind: 'Văn bản chính thức', title: 'Hiến pháp nước Cộng hòa xã hội chủ nghĩa Việt Nam năm 1980', author: 'Quốc hội khóa VI (thông qua ngày 18/12/1980)' },
  hienphap1992: { kind: 'Văn bản chính thức', title: 'Hiến pháp nước Cộng hòa xã hội chủ nghĩa Việt Nam năm 1992', author: 'Quốc hội khóa VIII (thông qua ngày 15/4/1992)' },
  hienphap2013: { kind: 'Văn bản chính thức', title: 'Hiến pháp nước Cộng hòa xã hội chủ nghĩa Việt Nam năm 2013', author: 'Quốc hội khóa XIII (thông qua ngày 28/11/2013)' },
  hienphapvnch1956: { kind: 'Văn bản chính thức', title: 'Hiến pháp Việt Nam Cộng hòa năm 1956', author: 'Quốc hội Lập hiến VNCH (ban hành ngày 26/10/1956)' },
  hienphapvnch1967: { kind: 'Văn bản chính thức', title: 'Hiến pháp Việt Nam Cộng hòa năm 1967', author: 'Quốc hội Lập hiến VNCH (ban hành ngày 1/4/1967)' },
  nq1976: {
    kind: 'Văn bản chính thức',
    title: 'Nghị quyết của Quốc hội nước Việt Nam thống nhất về tên nước, Quốc kỳ, Quốc huy, Thủ đô, Quốc ca, đổi tên thành phố Sài Gòn – Gia Định (2/7/1976)',
    author: 'Quốc hội khóa VI, kỳ họp thứ nhất',
  },
  geneva1954: {
    kind: 'Văn bản chính thức',
    title: 'Hiệp định đình chỉ chiến sự ở Việt Nam và Tuyên bố cuối cùng của Hội nghị Genève về Đông Dương (20–21/7/1954)',
    author: 'Hội nghị Genève về Đông Dương',
  },
  paris1973: {
    kind: 'Văn bản chính thức',
    title: 'Hiệp định về chấm dứt chiến tranh, lập lại hòa bình ở Việt Nam (ký tại Paris ngày 27/1/1973)',
    author: 'Các bên tham gia Hội nghị Paris về Việt Nam',
  },
  unres32_2: {
    kind: 'Văn bản chính thức',
    title: 'Nghị quyết 32/2 của Đại hội đồng Liên Hợp Quốc về việc kết nạp nước Cộng hòa xã hội chủ nghĩa Việt Nam (20/9/1977)',
    author: 'Đại hội đồng Liên Hợp Quốc',
  },
  nq202_2025: {
    kind: 'Văn bản chính thức',
    title: 'Nghị quyết số 202/2025/QH15 về việc sắp xếp đơn vị hành chính cấp tỉnh (12/6/2025)',
    author: 'Quốc hội khóa XV',
  },
  hienphap2025: {
    kind: 'Văn bản chính thức',
    title: 'Nghị quyết sửa đổi, bổ sung một số điều của Hiến pháp nước Cộng hòa xã hội chủ nghĩa Việt Nam năm 2013 (16/6/2025)',
    author: 'Quốc hội khóa XV, kỳ họp thứ 9',
  },
  nq15_2008: {
    kind: 'Văn bản chính thức',
    title: 'Nghị quyết số 15/2008/QH12 về việc điều chỉnh địa giới hành chính thành phố Hà Nội và một số tỉnh có liên quan (29/5/2008)',
    author: 'Quốc hội khóa XII',
  },
  wto_vn: {
    kind: 'Tài liệu chính thức',
    title: 'Viet Nam and the WTO (trang thông tin thành viên)',
    author: 'World Trade Organization',
    url: 'https://www.wto.org/english/thewto_e/countries_e/vietnam_e.htm',
  },

  /* ---------- Tài liệu lưu trữ Hoa Kỳ ---------- */
  frus1952_54v16: {
    kind: 'Tài liệu lưu trữ',
    title: 'Foreign Relations of the United States, 1952–1954, Volume XVI: The Geneva Conference',
    author: 'Office of the Historian, U.S. Department of State',
    url: 'https://history.state.gov/historicaldocuments/frus1952-54v16',
  },
  frus1961_63v3: {
    kind: 'Tài liệu lưu trữ',
    title: 'Foreign Relations of the United States, 1961–1963, Volume III: Vietnam, January–August 1963',
    author: 'Office of the Historian, U.S. Department of State',
    url: 'https://history.state.gov/historicaldocuments/frus1961-63v03',
  },
  frus1961_63v4: {
    kind: 'Tài liệu lưu trữ',
    title: 'Foreign Relations of the United States, 1961–1963, Volume IV: Vietnam, August–December 1963',
    author: 'Office of the Historian, U.S. Department of State',
    url: 'https://history.state.gov/historicaldocuments/frus1961-63v04',
  },
  pentagon: {
    kind: 'Tài liệu lưu trữ',
    title: 'United States – Vietnam Relations, 1945–1967 (Hồ sơ Lầu Năm Góc / Pentagon Papers)',
    author: 'U.S. Department of Defense; National Archives công bố toàn văn năm 2011',
    url: 'https://www.archives.gov/research/pentagon-papers',
  },
  hanyok: {
    kind: 'Tài liệu lưu trữ',
    title: 'Skunks, Bogies, Silent Hounds, and the Flying Fish: The Gulf of Tonkin Mystery, 2–4 August 1964',
    author: 'Robert J. Hanyok, Cryptologic Quarterly (NSA)',
    year: 'viết 1998–2001, giải mật 2005',
  },
});
