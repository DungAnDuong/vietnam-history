/* =====================================================================
 * history-data.js — Mô hình dữ liệu & kho dữ liệu (Data model & store)
 * ---------------------------------------------------------------------
 * File này KHÔNG chứa dữ liệu lịch sử. Nó định nghĩa:
 *   - Các bảng dữ liệu rỗng: SOURCES, PERIODS, HISTORICAL_ENTITIES,
 *     TIMELINE_LANES, HISTORICAL_EVENTS, HISTORICAL_PEOPLE
 *   - Các hàm đăng ký (VNH.addEvents(...)) được các file trong js/data/ gọi
 *   - Hàm VNH.buildStore() tạo chỉ mục, liên kết chéo, phân loại sự kiện liên quan
 *
 * Dữ liệu lịch sử nằm trong js/data/*.js. Muốn bổ sung sự kiện, chỉ cần
 * thêm bản ghi vào các file đó (hoặc tạo file mới và thêm thẻ <script>).
 * ===================================================================== */
(function (global) {
  'use strict';

  const VNH = (global.VNH = global.VNH || {});

  VNH.CONFIG = {
    /* Trục thời gian bắt đầu từ năm hiện tại (tối thiểu 2026 theo yêu cầu dự án) */
    CURRENT_YEAR: Math.max(2026, new Date().getFullYear()),
    /* Mốc xa nhất của trục: năm Nhâm Tuất (2879 TCN) theo truyền thuyết được Toàn thư chép */
    EARLIEST_YEAR: -2879,
  };

  VNH.data = {
    SOURCES: {},
    PERIODS: [],
    HISTORICAL_ENTITIES: [],
    TIMELINE_LANES: [],
    HISTORICAL_EVENTS: [],
    HISTORICAL_PEOPLE: [],
  };

  /* ---------------- Từ điển giá trị (enums) ---------------- */
  VNH.ENUMS = {
    certainty: {
      confirmed: { label: 'Đã xác nhận', short: 'Xác nhận', desc: 'Có căn cứ sử liệu hoặc tài liệu đáng tin cậy.' },
      estimated: { label: 'Ước tính', short: 'Ước tính', desc: 'Niên đại hoặc thông tin mang tính ước tính, khoảng thời gian.' },
      debated: { label: 'Còn tranh luận', short: 'Tranh luận', desc: 'Các nguồn hoặc nhà nghiên cứu có quan điểm khác nhau.' },
      legendary: { label: 'Truyền thuyết', short: 'Truyền thuyết', desc: 'Nội dung thuộc truyền thuyết, được thư tịch cổ ghi lại; không phải sử liệu xác thực.' },
      unverified: { label: 'Chưa kiểm chứng', short: 'Chưa kiểm chứng', desc: 'Chưa đủ căn cứ xác thực.' },
    },
    entityType: {
      state: { label: 'Nhà nước', desc: 'Thực thể có lãnh thổ, dân cư và bộ máy cai trị tự xưng/được thừa nhận là một nước.' },
      dynasty: { label: 'Triều đại', desc: 'Một dòng họ nắm quyền cai trị một nhà nước qua nhiều đời.' },
      government: { label: 'Chính quyền', desc: 'Bộ máy cai trị (có thể là chính quyền đô hộ, thuộc địa, chúa, chính quyền địa phương…), không nhất thiết là một nhà nước độc lập.' },
      'provisional-government': { label: 'Chính phủ lâm thời', desc: 'Chính phủ được tuyên bố thành lập mang tính lâm thời; tư cách pháp lý cần đọc theo bối cảnh.' },
      organization: { label: 'Tổ chức chính trị', desc: 'Đảng phái, mặt trận, hội đoàn chính trị. Không phải là nhà nước.' },
      movement: { label: 'Phong trào / Khởi nghĩa', desc: 'Phong trào yêu nước, khởi nghĩa, phong trào cải cách. Không mặc định là nhà nước.' },
      military: { label: 'Lực lượng quân sự', desc: 'Lực lượng quân sự hiện diện/tham chiến trên lãnh thổ Việt Nam.' },
    },
    category: {
      founding: { label: 'Lập quốc – Thành lập', icon: '◆' },
      politics: { label: 'Chính trị', icon: '■' },
      war: { label: 'Chiến tranh – Quân sự', icon: '✕' },
      uprising: { label: 'Khởi nghĩa – Kháng chiến', icon: '▲' },
      diplomacy: { label: 'Ngoại giao – Hiệp định', icon: '◎' },
      law: { label: 'Pháp luật – Hành chính', icon: '§' },
      culture: { label: 'Văn hóa – Giáo dục', icon: '✦' },
      economy: { label: 'Kinh tế – Xã hội', icon: '●' },
      archaeology: { label: 'Khảo cổ học', icon: '◇' },
      legend: { label: 'Truyền thuyết', icon: '☁' },
    },
  };

  /* ---------------- Hàm đăng ký dữ liệu ---------------- */
  VNH.addSources = (obj) => Object.assign(VNH.data.SOURCES, obj);
  VNH.addPeriods = (arr) => VNH.data.PERIODS.push(...arr);
  VNH.addEntities = (arr) => VNH.data.HISTORICAL_ENTITIES.push(...arr);
  VNH.addLanes = (arr) => VNH.data.TIMELINE_LANES.push(...arr);
  VNH.addEvents = (arr) => VNH.data.HISTORICAL_EVENTS.push(...arr);
  VNH.addPeople = (arr) => VNH.data.HISTORICAL_PEOPLE.push(...arr);

  /* ---------------- Tiện ích ngày tháng ---------------- */
  const DATE_RE = /^(-?\d{1,4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/;

  /** "1963-11-01" | "1963-11" | "1963" | "-257" → {y,m,d} (y âm = TCN) */
  function parseDate(s) {
    if (s === null || s === undefined || s === '') return null;
    const m = DATE_RE.exec(String(s).trim());
    if (!m) return null;
    return { y: parseInt(m[1], 10), m: m[2] ? parseInt(m[2], 10) : null, d: m[3] ? parseInt(m[3], 10) : null };
  }

  /** Năm thập phân dùng để định vị trên trục */
  function toDecimal(p, atEnd) {
    if (!p) return null;
    let v = p.y;
    if (p.m) v += (p.m - 1) / 12 + (p.d ? (p.d - 1) / 365 : atEnd ? 1 / 12 - 0.001 : 0);
    else if (atEnd) v += 0.999;
    return v;
  }

  function formatYear(y) {
    if (y === null || y === undefined) return 'nay';
    return y < 0 ? `${-y} TCN` : String(y);
  }

  function formatDate(p) {
    if (!p) return '';
    const y = formatYear(p.y);
    if (p.d && p.m) return `${p.d}/${p.m}/${y}`;
    if (p.m) return `tháng ${p.m}/${y}`;
    return y;
  }

  function yearRangeLabel(a, b) {
    if (b === null || b === undefined) return `${formatYear(a)} – nay`;
    if (a === b) return formatYear(a);
    if (a < 0 && b < 0) return `${-a} – ${-b} TCN`;
    return `${formatYear(a)} – ${formatYear(b)}`;
  }

  /** Số năm giữa hai mốc (không có năm 0 giữa TCN và CN). b rỗng = năm hiện tại */
  function spanYears(a, b) {
    if (b === null || b === undefined) b = VNH.CONFIG.CURRENT_YEAR;
    let n = b - a;
    if (a < 0 && b > 0) n -= 1;
    return Math.max(0, Math.round(n));
  }
  /** "(216 năm)", "(≈2.621 năm)", "(dưới 1 năm)" */
  function spanLabel(a, b, approx) {
    if (a === null || a === undefined || isNaN(a)) return '';
    const n = spanYears(a, b);
    if (n < 1) return '(dưới 1 năm)';
    return `(${approx ? '≈' : ''}${n.toLocaleString('vi-VN')} năm)`;
  }

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  /** Bỏ dấu tiếng Việt, chữ thường — dùng cho tìm kiếm */
  const normalize = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  VNH.util = { parseDate, toDecimal, formatYear, formatDate, yearRangeLabel, spanYears, spanLabel, esc, normalize };

  /* =====================================================================
   * buildStore — tạo chỉ mục và liên kết chéo
   * ===================================================================== */
  VNH.buildStore = function buildStore() {
    const D = VNH.data;
    const warnings = [];
    const CUR = VNH.CONFIG.CURRENT_YEAR;

    const store = {
      warnings,
      sources: D.SOURCES,
      periods: D.PERIODS.slice(),
      entities: D.HISTORICAL_ENTITIES.slice(),
      lanes: D.TIMELINE_LANES.slice(),
      events: D.HISTORICAL_EVENTS.slice(),
      people: D.HISTORICAL_PEOPLE.slice(),
      periodById: new Map(),
      entityById: new Map(),
      laneById: new Map(),
      laneByEntity: new Map(),
      eventById: new Map(),
      personById: new Map(),
      places: new Map(), // tên địa danh → [eventId]
    };

    const resolveSources = (list, ownerId) =>
      (list || []).map((s) => {
        if (s && s.ref) {
          const base = D.SOURCES[s.ref];
          if (!base) warnings.push(`${ownerId}: nguồn "${s.ref}" không tồn tại trong SOURCES`);
          return Object.assign({ id: s.ref }, base || { title: s.ref }, { note: s.note || '' , locator: s.locator || '' });
        }
        return s;
      });

    /* Periods */
    store.periods.forEach((p) => {
      p.t0 = toDecimal(parseDate(p.start));
      p.t1 = p.end ? toDecimal(parseDate(p.end)) : CUR + 1;
      const py0 = parseInt(p.start, 10), py1 = p.end ? parseInt(p.end, 10) : null;
      p.spanText = spanLabel(py0, py1, p.id === 'hung-vuong');
      store.periodById.set(p.id, p);
    });
    store.periods.sort((a, b) => a.t0 - b.t0);

    /* Entities */
    store.entities.forEach((e) => {
      if (store.entityById.has(e.id)) warnings.push(`Trùng id thực thể: ${e.id}`);
      e.sources = resolveSources(e.sources, e.id);
      e.lane = null;
      e.events = [];
      store.entityById.set(e.id, e);
    });

    /* Lanes */
    store.lanes.forEach((l, i) => {
      l.order = i;
      l.events = [];
      l.t0 = l.startYear;
      /* Năm nguyên = hết năm đó; năm thập phân (vd 1975.32) = đúng thời điểm đó */
      l.t1 = l.endYear === null || l.endYear === undefined ? CUR + 0.999 : Number.isInteger(l.endYear) ? l.endYear + 0.999 : l.endYear;
      if (!l.yearLabel && l.entity) l.yearLabel = l.entity.yearLabel;
      const ent = store.entityById.get(l.entityId);
      if (!ent) warnings.push(`Lane ${l.id}: entityId "${l.entityId}" không tồn tại`);
      else ent.lane = l;
      l.entity = ent || null;
      if (ent) {
        const approx = ['legendary', 'estimated'].includes(ent.certainty);
        l.spanText = spanLabel(ent.startYear, ent.endYear, approx);
        ent.spanText = l.spanText;
      }
      store.laneById.set(l.id, l);
      store.laneByEntity.set(l.entityId, l);
    });

    /* People */
    store.people.forEach((p) => {
      if (store.personById.has(p.id)) warnings.push(`Trùng id nhân vật: ${p.id}`);
      p.sources = resolveSources(p.sources, p.id);
      p.eventIds = new Set(p.relatedEvents || []);
      store.personById.set(p.id, p);
    });

    /* Events */
    store.events.forEach((ev) => {
      if (store.eventById.has(ev.id)) warnings.push(`Trùng id sự kiện: ${ev.id}`);
      ev.start = parseDate(ev.startDate);
      ev.end = parseDate(ev.endDate);
      if (!ev.start) warnings.push(`${ev.id}: startDate không hợp lệ (${ev.startDate})`);
      ev.t0 = toDecimal(ev.start);
      ev.t1 = ev.end ? toDecimal(ev.end, true) : ev.t0;
      ev.isRange = !!ev.end && ev.t1 - ev.t0 > 0.05;
      ev.relatedEntityIds = ev.relatedEntityIds || [];
      ev.relatedEvents = ev.relatedEvents || [];
      ev.people = ev.people || [];
      ev.importance = ev.importance || 1;
      ev.sources = resolveSources(ev.sources, ev.id);
      if (!ev.sources.length) warnings.push(`${ev.id}: chưa có nguồn tham khảo`);
      if (!VNH.ENUMS.certainty[ev.certainty]) warnings.push(`${ev.id}: certainty không hợp lệ (${ev.certainty})`);
      store.eventById.set(ev.id, ev);
    });

    /* Sắp xếp theo thời gian tăng dần */
    store.events.sort((a, b) => a.t0 - b.t0 || a.t1 - b.t1);
    store.events.forEach((ev, i) => (ev.index = i));

    /* Gán giai đoạn */
    store.events.forEach((ev) => {
      let p = ev.periodId ? store.periodById.get(ev.periodId) : null;
      if (!p) p = store.periods.find((pp) => ev.t0 >= pp.t0 && ev.t0 < pp.t1) || null;
      ev.period = p;
      ev.periodId = p ? p.id : null;
    });

    /* Liên kết sự kiện ↔ thực thể, nhân vật, địa danh */
    store.events.forEach((ev) => {
      const ent = store.entityById.get(ev.primaryEntityId);
      if (!ent) warnings.push(`${ev.id}: primaryEntityId "${ev.primaryEntityId}" không tồn tại`);
      else {
        ent.events.push(ev);
        if (ent.lane) ent.lane.events.push(ev);
        else warnings.push(`${ev.id}: thực thể ${ent.id} chưa có lane`);
      }
      ev.relatedEntityIds.forEach((id) => {
        if (!store.entityById.has(id)) warnings.push(`${ev.id}: relatedEntityId "${id}" không tồn tại`);
      });
      ev.people.forEach((pp) => {
        const person = store.personById.get(pp.personId);
        if (!person) warnings.push(`${ev.id}: nhân vật "${pp.personId}" không tồn tại`);
        else person.eventIds.add(ev.id);
      });
      ev.relatedEvents.forEach((id) => {
        if (!store.eventById.has(id)) warnings.push(`${ev.id}: relatedEvent "${id}" không tồn tại`);
      });
      const places = ev.places && ev.places.length ? ev.places : ev.location ? [ev.location] : [];
      ev.placeList = places;
      places.forEach((pl) => {
        const key = pl.trim();
        if (!store.places.has(key)) store.places.set(key, []);
        store.places.get(key).push(ev.id);
      });
    });

    /* Kiểm tra liên kết nhân vật & thực thể */
    store.people.forEach((p) => {
      (p.relatedEvents || []).forEach((id) => {
        if (!store.eventById.has(id)) warnings.push(`Nhân vật ${p.id}: relatedEvent "${id}" không tồn tại`);
      });
      p.events = [...p.eventIds].map((id) => store.eventById.get(id)).filter(Boolean).sort((a, b) => a.t0 - b.t0);
    });
    store.entities.forEach((e) => {
      [...(e.predecessorIds || []), ...(e.successorIds || [])].forEach((id) => {
        if (!store.entityById.has(id)) warnings.push(`Thực thể ${e.id}: liên kết "${id}" không tồn tại`);
      });
    });

    /* Liên kết hai chiều sự kiện–sự kiện */
    store.events.forEach((ev) => {
      ev.relatedEvents.forEach((id) => {
        const other = store.eventById.get(id);
        if (other && !other.relatedEvents.includes(ev.id)) other._backLinks = (other._backLinks || []).concat(ev.id);
      });
    });

    store.lanes.forEach((l) => l.events.sort((a, b) => a.t0 - b.t0));

    if (warnings.length && global.console) console.warn('[VNH] Cảnh báo dữ liệu:', warnings);
    VNH.store = store;
    return store;
  };

  /* =====================================================================
   * Truy vấn sự kiện liên quan — phân nhóm theo yêu cầu mục 6.D
   * ===================================================================== */
  VNH.relatedGroups = function relatedGroups(ev) {
    const S = VNH.store;
    const linked = new Set([...ev.relatedEvents, ...(ev._backLinks || [])]);
    linked.delete(ev.id);
    const before = [], concurrent = [], after = [];
    linked.forEach((id) => {
      const o = S.eventById.get(id);
      if (!o) return;
      if (o.t1 < ev.t0 - 0.0001 && !(o.t0 >= ev.t0)) before.push(o);
      else if (o.t0 > ev.t1 + 0.0001) after.push(o);
      else concurrent.push(o);
    });

    /* Sự kiện liên quan đến nhân vật */
    const personIds = new Set(ev.people.map((p) => p.personId));
    const byPerson = [];
    S.events.forEach((o) => {
      if (o.id === ev.id || linked.has(o.id)) return;
      if (o.people.some((p) => personIds.has(p.personId))) byPerson.push(o);
    });

    /* Sự kiện của chính quyền / thực thể khác cùng thời điểm */
    const otherEntity = [];
    const myEntities = new Set([ev.primaryEntityId, ...ev.relatedEntityIds]);
    S.events.forEach((o) => {
      if (o.id === ev.id || linked.has(o.id) || byPerson.includes(o)) return;
      if (o.primaryEntityId === ev.primaryEntityId) return;
      const overlapsTime = o.t0 <= ev.t1 + 1 && o.t1 >= ev.t0 - 1;
      const sharesEntity = myEntities.has(o.primaryEntityId) || o.relatedEntityIds.some((id) => myEntities.has(id));
      if (overlapsTime && (sharesEntity || Math.abs(o.t0 - ev.t0) < 0.6)) otherEntity.push(o);
    });

    const byTime = (a, b) => a.t0 - b.t0;
    return {
      before: before.sort(byTime),
      concurrent: concurrent.sort(byTime),
      after: after.sort(byTime),
      byPerson: byPerson.sort(byTime).slice(0, 12),
      otherEntity: otherEntity.sort(byTime).slice(0, 12),
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
