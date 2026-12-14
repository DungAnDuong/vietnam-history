/* =====================================================================
 * timeline-engine.js — Bộ máy Multi-lane Timeline (không phụ thuộc DOM)
 * ---------------------------------------------------------------------
 *  - TimeScale: một trục thời gian chung (năm hiện tại → quá khứ) với tỷ lệ
 *    từng đoạn (piecewise) để giai đoạn hiện đại dày sự kiện có nhiều chỗ hơn.
 *    Mọi đường timeline dùng chung một TimeScale ⇒ đồng bộ khi zoom/cuộn.
 *  - layout(): xếp các lane vào các hàng (lane không trùng thời gian có thể
 *    dùng chung hàng), xếp các mốc sự kiện thành nhiều tầng để tránh chồng lấn,
 *    tạo các "điểm phản chiếu" (ghost) trên lane của thực thể liên quan và
 *    các đường nối giữa chúng.
 * ===================================================================== */
(function (VNH) {
  'use strict';

  const CUR = VNH.CONFIG.CURRENT_YEAR;

  /* Tỷ lệ cơ sở: pixel / năm cho từng đoạn (ở mức zoom 1) */
  const BASE_SEGMENTS = [
    { from: CUR + 1, to: 1945, ppy: 16 },
    { from: 1945, to: 1858, ppy: 7 },
    { from: 1858, to: 1400, ppy: 2.6 },
    { from: 1400, to: 900, ppy: 2.2 },
    { from: 900, to: -300, ppy: 1.0 },
    { from: -300, to: -2900, ppy: 0.16 },
  ];

  const TICK_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];

  class TimeScale {
    constructor(zoom, segments) {
      this.zoom = zoom;
      this.segs = [];
      let off = 0;
      for (const s of segments || BASE_SEGMENTS) {
        const ppy = s.ppy * zoom;
        const w = (s.from - s.to) * ppy;
        this.segs.push({ from: s.from, to: s.to, ppy, x0: off, x1: off + w });
        off += w;
      }
      this.width = off;
      this.maxYear = this.segs[0].from;
      this.minYear = this.segs[this.segs.length - 1].to;
    }
    /** năm (thập phân) → toạ độ px tính từ đầu trục (năm hiện tại) */
    x(year) {
      if (year >= this.maxYear) return 0;
      for (const s of this.segs) if (year >= s.to) return s.x0 + (s.from - year) * s.ppy;
      return this.width;
    }
    /** toạ độ px → năm thập phân */
    year(x) {
      if (x <= 0) return this.maxYear;
      for (const s of this.segs) if (x <= s.x1) return s.from - (x - s.x0) / s.ppy;
      return this.minYear;
    }
    /** các vạch chia năm */
    ticks(minGap) {
      minGap = minGap || 84;
      const out = [];
      let lastX = -Infinity;
      for (const s of this.segs) {
        const step = TICK_STEPS.find((st) => st * s.ppy >= minGap) || 1000;
        let y = Math.floor(Math.min(s.from, CUR) / step) * step;
        for (; y > s.to - 0.0001; y -= step) {
          if (y === 0) continue; // không có năm 0
          const x = this.x(y);
          if (x - lastX < minGap * 0.7) continue;
          out.push({ year: y, x, major: y % (step * 5) === 0 });
          lastX = x;
        }
      }
      return out;
    }
    /** vị trí các điểm đổi tỷ lệ (để hiển thị dấu hiệu cho người xem) */
    breaks() {
      return this.segs.slice(1).map((s, i) => ({ x: s.x0, year: s.from, from: this.segs[i].ppy, to: s.ppy }));
    }
  }

  /* ---------------- Hằng số bố cục ---------------- */
  const L = {
    HEAD: 30, // chiều cao tiêu đề lane
    LEVEL: 26, // chiều cao 1 tầng sự kiện
    PAD: 8,
    COLLAPSED: 44,
    ROW_GAP: 8,
    LANE_GAP: 14, // khoảng hở ngang tối thiểu giữa 2 lane cùng hàng
    MAX_LEVELS: 7,
  };

  const textW = (s, px) => Math.round([...(s || '')].length * px);

  function laneLabelWidth(lane) {
    return Math.max(textW(lane.displayName, 7.4), textW((lane.yearLabel || '') + ' ' + (lane.spanText || '') + ' · Tổ chức chính trị', 6.2)) + 46;
  }

  function eventLabelWidth(ev) {
    // nhãn = <em>năm</em> + tiêu đề ngắn; đệm 12px, lệch 11px so với chấm, CSS max-width 200px
    const year = textW(ev.yearShort || ev.yearLabel || '', 7.2) + 5;
    const title = textW(ev.shortTitle || ev.title, 6.7);
    return Math.min(200, year + title + 12) + 11 + 8;
  }

  /**
   * layout
   * @param {object} o { scale, lanes:[lane], events:[ev] (đã lọc), collapsed:Set, priorityOf(lane) }
   */
  function layout(o) {
    const { scale, lanes, events, collapsed } = o;
    const visibleLaneIds = new Set(lanes.map((l) => l.id));
    const laneOfEntity = new Map(lanes.map((l) => [l.entityId, l]));

    /* 1. Kích thước ngang của lane */
    const LB = lanes.map((lane) => {
      const x0 = scale.x(lane.t1);
      const x1 = Math.max(scale.x(lane.t0), x0 + 8);
      const reserve = Math.max(x1, x0 + laneLabelWidth(lane)) + L.LANE_GAP;
      return { lane, x0, x1, reserve, items: [], levels: 1, height: 0, row: null };
    });
    const byLane = new Map(LB.map((b) => [b.lane.id, b]));

    /* 2. Phân sự kiện vào lane; tạo ghost trên lane của thực thể liên quan */
    events.forEach((ev) => {
      const home = laneOfEntity.get(ev.primaryEntityId);
      if (home) {
        const b = byLane.get(home.id);
        const xa = scale.x(ev.t1);
        const xb = scale.x(ev.t0);
        b.items.push({ ev, ghost: false, x: xa, x2: xb });
      }
      ev.relatedEntityIds.forEach((eid) => {
        const lane = laneOfEntity.get(eid);
        if (!lane || (home && lane.id === home.id)) return;
        if (ev.t0 > lane.t1 + 0.5 || ev.t1 < lane.t0 - 0.5) return; // ngoài thời gian tồn tại của lane
        const b = byLane.get(lane.id);
        const xm = scale.x((ev.t0 + ev.t1) / 2);
        b.items.push({ ev, ghost: true, x: xm, x2: xm });
      });
    });

    /* 3. Xếp tầng trong mỗi lane để tránh chồng lấn */
    LB.forEach((b) => {
      const isCollapsed = collapsed.has(b.lane.id);
      b.collapsed = isCollapsed;
      b.items.sort((p, q) => p.x - q.x || (p.ghost ? 1 : -1));
      if (isCollapsed) {
        b.items.forEach((it) => { it.level = 0; it.compact = true; });
        b.levels = 1;
        b.height = L.COLLAPSED;
        return;
      }
      const ends = [];
      b.items.forEach((it) => {
        const xs = Math.min(it.x, it.x2) - 9;
        const xe = Math.max(it.x, it.x2) + (it.ghost ? 12 : eventLabelWidth(it.ev));
        let lvl = ends.findIndex((e) => e <= xs);
        if (lvl === -1) {
          if (ends.length < L.MAX_LEVELS) { lvl = ends.length; ends.push(0); }
          else {
            // hết tầng: đặt vào tầng kết thúc sớm nhất, ẩn nhãn
            lvl = ends.indexOf(Math.min(...ends));
            it.compact = true;
          }
        }
        ends[lvl] = it.compact ? Math.max(ends[lvl], Math.max(it.x, it.x2) + 12) : xe;
        it.level = lvl;
      });
      b.levels = Math.max(1, ends.length);
      b.height = L.HEAD + b.levels * L.LEVEL + L.PAD;
    });

    /* 4–5. Xếp lane theo kiểu "skyline": mỗi lane đặt ở vị trí thấp nhất
     *      không chồng lên lane khác có khoảng thời gian giao nhau.
     *      Các nhóm ưu tiên (mạch chính, chính quyền song song, tổ chức…)
     *      được xếp thành từng khối tách biệt từ trên xuống. */
    const prio = (l) => (o.priorityOf ? o.priorityOf(l) : l.priority || 0);
    const sorted = LB.slice().sort((a, b) => prio(a.lane) - prio(b.lane) || a.x0 - b.x0 || a.lane.order - b.lane.order);
    const rows = []; // giữ tương thích: mỗi lane một "row" riêng
    let blockTop = 0, blockBottom = 0, curCls = null;
    const placed = [];
    sorted.forEach((b) => {
      const cls = prio(b.lane);
      if (cls !== curCls) {
        if (curCls !== null) blockTop = blockBottom + L.ROW_GAP * 3;
        curCls = cls;
        placed.length = 0;
      }
      const overlapping = placed.filter((p) => p.x0 < b.reserve && b.x0 < p.reserve);
      const candidates = [blockTop, ...overlapping.map((p) => p.y + p.height + L.ROW_GAP)].sort((m, n) => m - n);
      let yy = blockTop;
      for (const c of candidates) {
        if (!overlapping.some((p) => c < p.y + p.height + L.ROW_GAP && p.y < c + b.height + L.ROW_GAP)) { yy = c; break; }
      }
      b.y = yy;
      placed.push(b);
      blockBottom = Math.max(blockBottom, yy + b.height);
      const row = { cls, y: yy, h: b.height, lanes: [b] };
      b.row = row;
      rows.push(row);
    });
    const y = blockBottom + L.ROW_GAP;

    /* 6. Toạ độ tuyệt đối của từng mốc & đường nối */
    const pos = new Map(); // `${evId}|${laneId}` → {x,y}
    LB.forEach((b) => {
      b.items.forEach((it) => {
        it.cy = b.collapsed ? L.COLLAPSED - 11 : L.HEAD + it.level * L.LEVEL + L.LEVEL / 2;
        const absY = b.y + it.cy;
        const k = `${it.ev.id}|${b.lane.id}`;
        if (!pos.has(k) || !it.ghost) pos.set(k, { x: it.x2 === it.x ? it.x : it.x2, y: absY, ghost: it.ghost });
        if (!it.ghost) pos.set(it.ev.id, { x: it.x2, y: absY, laneId: b.lane.id });
      });
    });

    const connectors = [];
    LB.forEach((b) => {
      b.items.forEach((it) => {
        if (!it.ghost) return;
        const home = pos.get(it.ev.id);
        if (!home) return;
        connectors.push({ evId: it.ev.id, x: it.x, y1: home.y, y2: b.y + it.cy });
      });
    });

    return { scale, rows, lanes: LB, height: y, pos, connectors, visibleLaneIds };
  }

  VNH.Engine = { TimeScale, layout, L, BASE_SEGMENTS };
})(window.VNH);
