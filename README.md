# LỊCH SỬ VIỆT NAM – HÀNH TRÌNH NGÀN NĂM

> “Từ buổi đầu dựng nước đến Việt Nam hôm nay – Một hành trình nghìn năm lịch sử.”

Đây là một bảo tàng lịch sử số dạng **dòng thời gian đa tuyến** (multi-lane timeline). Mỗi nhà nước, triều đại, chính quyền, tổ chức hay phong trào được vẽ thành một đường riêng, và tất cả dùng chung một trục năm từ **năm hiện tại** ngược về **thời Hùng Vương – Văn Lang**.

Website chỉ dùng HTML, CSS và JavaScript thuần. Không có backend, cơ sở dữ liệu hay bước build.

---

## 1. Cách sử dụng

### Mở website
Mở trực tiếp file `index.html` bằng trình duyệt (Chrome, Edge, Firefox, Safari bản mới). Không cần cài đặt hay chạy máy chủ.

> Website lấy hai phông chữ (Be Vietnam Pro, Playfair Display) từ Google Fonts. Khi không có mạng, trình duyệt tự dùng phông dự phòng và website vẫn hoạt động đầy đủ.

### Thao tác trên timeline (máy tính)
| Thao tác | Tác dụng |
|---|---|
| Lăn chuột, phím ↑ ↓, PageUp/PageDown, Home/End | Cuộn lên xuống giữa các đường timeline |
| Shift + lăn chuột | Di chuyển theo thời gian (sang phải là về quá khứ) |
| Ctrl + lăn chuột, hoặc nút − / + | Phóng to, thu nhỏ (tâm phóng là vị trí con trỏ) |
| Kéo chuột | Di chuyển tự do |
| Bấm vào điểm sự kiện | Mở panel chi tiết bên phải |
| Bấm vào tiêu đề một đường | Thu gọn hoặc mở rộng đường đó |
| Thanh tiến trình | Cho biết vị trí đang xem; bấm vào để nhảy nhanh |
| `/` | Đưa con trỏ vào ô tìm kiếm |
| `←` `→` | Chuyển sang sự kiện trước hoặc sau |
| `Esc` | Đóng panel chi tiết |

- **Thanh giai đoạn**: chọn một giai đoạn để chỉ xem các thực thể và sự kiện của giai đoạn đó.
- **Thực thể & bộ lọc** (thanh bên):
  - Bật/tắt từng đường timeline.
  - Nút ⊙ để xem riêng một thực thể hoặc so sánh vài thực thể.
  - Nút i để xem thông tin thực thể.
  - Lọc theo loại sự kiện, loại thực thể và mức độ xác thực.
- **Điểm rỗng viền màu** (ghost): sự kiện của thực thể khác nhưng có liên quan đến đường này. Đường nét đứt nối nó với sự kiện gốc.
- **Đoạn thẳng** thay cho một điểm: sự kiện kéo dài (chiến dịch, phong trào…).
- **Ký hiệu “≈” trên trục năm**: chỗ đổi tỷ lệ. Thời kỳ cổ đại được nén lại để toàn bộ hơn 4.000 năm vừa trong một trục.

### Trên điện thoại (màn hình ≤ 760px)
Timeline chuyển thành danh sách dọc, nhóm theo giai đoạn. Đầu mỗi giai đoạn liệt kê **các thực thể cùng tồn tại**, và các vạch màu bên trái cho biết đường nào đang hoạt động. Các tab ở đầu danh sách cho phép xem riêng từng thực thể. Panel chi tiết mở toàn màn hình.

### Tìm kiếm
- Tìm sự kiện, nhân vật, nhà nước, triều đại, địa danh, hoặc **theo năm** (ví dụ `1963`, `257 TCN`).
- Không phân biệt chữ hoa, chữ thường hay dấu tiếng Việt: gõ `duong van minh` vẫn ra *Dương Văn Minh*.
- Chọn một kết quả thì timeline cuộn tới đúng vị trí, sự kiện được làm nổi bật và chi tiết được mở.

### Đường dẫn trực tiếp
Mọi trang chi tiết đều có địa chỉ riêng, và nút Back của trình duyệt hoạt động bình thường:

```
index.html#/event/ev-dao-chinh-1963
index.html#/person/duong-van-minh
index.html#/entity/vnch
index.html#/sources
index.html#/about
```

---

## 2. Cấu trúc thư mục

```
vietnam-history/
├── index.html
├── README.md
├── css/
│   ├── style.css          Biến màu, bố cục chung, header, thanh công cụ, panel chi tiết
│   ├── timeline.css       Timeline đa tuyến (desktop) và danh sách dọc (mobile)
│   └── responsive.css     Các điểm ngắt 1280 / 1100 / 900 / 760 / 380px
├── js/
│   ├── history-data.js    Không gian tên VNH, cấu hình, danh mục (enum), hàm tiện ích, buildStore()
│   ├── data/              ← TOÀN BỘ DỮ LIỆU LỊCH SỬ (tách khỏi giao diện)
│   │   ├── sources.js           Danh mục nguồn tham khảo
│   │   ├── periods.js           Các giai đoạn lịch sử
│   │   ├── entities.js          Thực thể lịch sử (HISTORICAL_ENTITIES) và đường timeline (TIMELINE_LANES)
│   │   ├── people.js            Nhân vật (HISTORICAL_PEOPLE)
│   │   ├── events-ancient.js    Hùng Vương → Ngô Quyền
│   │   ├── events-medieval.js   Đinh → Tây Sơn (968–1802)
│   │   ├── events-modern.js     Nhà Nguyễn → Điện Biên Phủ (1802–1954)
│   │   ├── events-1954-1975.js  Genève → 30/4/1975
│   │   └── events-contemporary.js  1975 → nay
│   ├── timeline-engine.js Tỷ lệ thời gian và thuật toán bố cục (không phụ thuộc DOM)
│   ├── timeline.js        Vẽ timeline, zoom, cuộn, chọn, bản mobile
│   ├── entity-manager.js  Bộ lọc dùng chung, thanh bên thực thể
│   ├── search.js          Chỉ mục và giao diện tìm kiếm
│   ├── event-detail.js    Panel chi tiết: sự kiện, nhân vật, thực thể, địa danh, nguồn
│   └── app.js             Khởi động, trạng thái, định tuyến bằng hash, phím tắt
├── assets/
│   ├── icons/drum.svg     Biểu tượng mặt trống đồng
│   └── images/
└── tools/
    └── validate.js        Công cụ kiểm tra dữ liệu (chạy bằng Node.js, không bắt buộc)
```

Lý do dữ liệu nằm trong file `.js` thay vì `.json`: trình duyệt chặn `fetch()` file JSON khi trang được mở trực tiếp bằng `file://`. Mỗi file dữ liệu chỉ gọi một hàm đăng ký, chẳng hạn `VNH.addEvents([...])`.

---

## 3. Mô hình dữ liệu

### Thực thể lịch sử – `VNH.addEntities([...])`
```js
{
  id: 'vnch',
  name: 'Việt Nam Cộng hòa',
  entityType: 'state',          // state | government | dynasty | organization | movement | military | provisional-government
  startYear: 1955, endYear: 1975, yearLabel: '26/10/1955 – 30/4/1975',
  description: '…',              // chuỗi hoặc mảng đoạn văn
  statusNote: '…',               // tư cách pháp lý, mức độ được công nhận…
  predecessorIds: ['quoc-gia-vn'], successorIds: [],
  territory: '…', capital: 'Sài Gòn', altNames: [],
  sources: [{ ref: 'miller2013' }], certainty: 'confirmed',
}
```
**Lưu ý**: không gán `state` cho một tổ chức, phong trào hay lực lượng quân sự. Khi tư cách của một thực thể còn được đánh giá khác nhau, ghi rõ trong `statusNote`.

### Đường timeline – `VNH.addLanes([...])`
```js
{ id: 'L-vnch', entityId: 'vnch', displayName: 'Việt Nam Cộng hòa', color: '#e9c14a',
  startYear: 1955.82, endYear: 1975.33, yearLabel: '1955–1975', priority: 1 }
```
- `startYear`/`endYear` nhận số thập phân để đặt mốc chính xác trong năm. Năm nguyên ở `endYear` được hiểu là hết năm đó.
- `priority` quyết định khối mà đường được xếp vào: 0 = mạch chính, 1 = chính quyền song song, 2 = tổ chức hoặc phong trào, 3 = lực lượng nước ngoài, 4 = Chăm Pa.

Các sự kiện **không** khai báo trong lane. Hệ thống tự gán chúng vào lane qua `primaryEntityId` và `relatedEntityIds`.

### Sự kiện – `VNH.addEvents([...])`
```js
{
  id: 'ev-…',                         // duy nhất, không đổi
  title: '…', shortTitle: '…',         // shortTitle hiển thị trên timeline
  startDate: '1963-11-01', endDate: '1963-11-02', // 'YYYY', 'YYYY-MM' hoặc 'YYYY-MM-DD'; năm TCN dùng số âm: '-257'
  yearLabel: '1/11/1963', yearShort: '1963', dateNote: '…',
  periodId: '1954-1975',               // tùy chọn: ghi đè giai đoạn tự tính theo ngày
  primaryEntityId: 'vnch', relatedEntityIds: ['us-forces'],
  category: 'politics',                // founding | politics | war | uprising | diplomacy | law | culture | economy | archaeology | legend
  location: '…', places: ['…'],         // places tạo chỉ mục địa danh có thể bấm
  importance: 1 | 2 | 3,               // cỡ điểm trên timeline
  summary, background, significance, impact, results,   // chuỗi hoặc mảng
  causes: { deep: '…', direct: '…' },
  development: [{ date: '…', text: '…' }],              // diễn biến theo trình tự
  perspectives: [{ label: '…', text: '…', source: 'refKey' }], // quan điểm, tranh luận
  people: [{ personId, role, position, actions: [] }],
  relatedEvents: ['ev-…'],             // liên kết hai chiều được tạo tự động
  sources: [{ ref: 'toanthu', locator: 'Bản kỷ, quyển V', note: '…' }],
  certainty: 'confirmed' | 'estimated' | 'debated' | 'legendary' | 'unverified',
  certaintyNote: '…',
}
```
Mục **Sự kiện liên quan** trong panel (xảy ra trước, đồng thời, tiếp theo, theo nhân vật, theo thực thể khác) được tính tự động từ `relatedEvents`, `people` và thời gian.

### Nhân vật – `VNH.addPeople([...])`
```js
{ id: 'duong-van-minh', name: 'Dương Văn Minh', birthYear: 1916, deathYear: 2001, lifeLabel: '…',
  hometown: '…', biography: […], career: [{ period, text }], positions: […],
  actions: […], decisions: […], perspectives: […], entityIds: ['vnch'],
  sources: [...], certainty: 'confirmed' }
```
Danh sách sự kiện của một nhân vật được lấy tự động từ trường `people` của các sự kiện.

### Nguồn – `VNH.addSources({ key: {...} })`
```js
toanthu: { kind: 'Chính sử', title: 'Đại Việt sử ký toàn thư', author: '…', publisher: '…', year: '…', url: '…' }
```
Sự kiện chỉ tham chiếu nguồn qua `ref`. Trang `#/sources` liệt kê toàn bộ danh mục kèm số lần được dẫn.

---

## 4. Bổ sung dữ liệu

1. **Nguồn**: nếu tài liệu chưa có trong `js/data/sources.js`, thêm một mục mới. Chỉ thêm tài liệu có thật. Chỉ ghi `url` khi đã kiểm tra đường dẫn tồn tại.
2. **Thực thể và lane** (nếu cần): thêm vào `js/data/entities.js`.
3. **Nhân vật**: thêm vào `js/data/people.js`.
4. **Sự kiện**: thêm vào file `events-*.js` phù hợp, hoặc tạo file mới rồi thêm thẻ `<script>` tương ứng vào `index.html`, sau `people.js` và trước `timeline-engine.js`.
5. Chạy công cụ kiểm tra:
   ```
   node tools/validate.js
   ```
   Công cụ báo **lỗi** (dừng với mã 1) khi gặp các trường hợp sau:
   - Id trùng.
   - Liên kết tới sự kiện, nhân vật hoặc thực thể không tồn tại.
   - Nguồn chưa đăng ký.
   - Ngày sai định dạng.
   - Thiếu `sources` hoặc `certainty`.
   - Quan điểm (`perspectives`) không có nguồn.
   - Giai đoạn không liền mạch.

   Ngoài ra công cụ đưa **ghi chú** về nguồn chưa được dùng, nhân vật chưa gắn với sự kiện nào, và sự kiện nằm ngoài khoảng thời gian của lane.

Kiến trúc được thiết kế để thêm hàng nghìn sự kiện mà không cần sửa mã giao diện:
- Bố cục timeline được tính lại cho các sự kiện sau khi lọc.
- Các tầng nhãn tự xếp để tránh chồng lấn. Khi quá dày, nhãn được thu thành điểm nhỏ và hiện đầy đủ khi phóng to.

---

## 5. Nguyên tắc về độ chính xác lịch sử

- **Không tự tạo dữ liệu.** Mỗi sự kiện, nhân vật và thực thể có trường `sources` trỏ tới tài liệu có thật và trường `certainty`.
- **Phân biệt mức độ xác thực**:
  - `legendary`: truyền thuyết (ví dụ niên đại 2879 TCN của Hồng Bàng thị).
  - `estimated`: niên đại ước tính.
  - `debated`: còn tranh luận.
  - `unverified`: chưa đủ căn cứ.
  - Trên timeline, điểm truyền thuyết có viền chấm, còn điểm “tranh luận” được tô nửa.
- **Nhiều quan điểm**: những vấn đề có ý kiến khác nhau được trình bày trong mục *Các quan điểm…*, mỗi quan điểm kèm nguồn. Ví dụ:
  - Ai ra lệnh giết anh em Ngô Đình Diệm.
  - Niên đại trận Như Nguyệt.
  - Tác giả bài *Nam quốc sơn hà*.
  - Số người chết trong nạn đói 1945.
  - Sự kiện vịnh Bắc Bộ đêm 4/8/1964.
- **Không suy diễn động cơ** của nhân vật. Hành động và quyết định chỉ được ghi khi có nguồn.
- **Phân biệt sử liệu, khảo cổ học và truyền thuyết** cho thời kỳ cổ đại.

### Giới hạn cần biết
- Dữ liệu ban đầu do người biên soạn tổng hợp từ các công trình được dẫn. Các niên đại của phần cổ – trung đại đã được đối chiếu với văn bản *Đại Việt sử ký toàn thư* (bản dịch Viện KHXH, NXB KHXH 1993) và *Khâm định Việt sử thông giám cương mục*. Phần lớn trích dẫn **chỉ trỏ tới công trình**, chưa ghi số trang cụ thể. Trường `locator` dùng để bổ sung vị trí chính xác (quyển, trang) khi kiểm chứng.
- Số liệu thương vong, quân số và nạn nhân thường khác nhau giữa các nguồn, nên website ghi rõ là ước tính hoặc nêu các con số khác nhau.
- Người dùng phát hiện sai sót xin đối chiếu với nguồn gốc và sửa trực tiếp trong `js/data/`, sau đó chạy `node tools/validate.js`.

---

## 6. Kiểm thử đã thực hiện

- `node tools/validate.js`: 0 lỗi dữ liệu. Có 146 sự kiện, 64 nhân vật, 47 thực thể/đường timeline, 58 nguồn và 17 giai đoạn liền mạch từ năm 2879 TCN đến nay.
- Chrome headless ở 1440×900 và 390×844:
  - Không có lỗi JavaScript.
  - Timeline bắt đầu ở năm hiện tại và các đường song song đúng thực thể.
  - Panel chi tiết hiển thị đủ các mục A–D.
  - Mục sự kiện liên quan và nhân vật bấm được.
  - Bản mobile không tràn ngang.
