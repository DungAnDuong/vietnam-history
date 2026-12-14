/* =====================================================================
 * timeline.js — Hiển thị Multi-lane Timeline
 *   - Desktop/tablet: trục ngang, năm hiện tại ở bên trái, đi về quá khứ
 *     sang phải; mỗi thực thể một đường (lane) màu riêng.
 *   - Mobile: timeline dọc, các thực thể cùng tồn tại thể hiện bằng các
 *     sọc màu song song + thanh tab chọn thực thể.
 * ===================================================================== */
(function (VNH) {
  'use strict';

  const { TimeScale, layout, L } = VNH.Engine;
  const U = VNH.util;
  const esc = U.esc;
  const AXIS_H = 48;
  const TOP = AXIS_H + 10;

  const T = (VNH.Timeline = {
    vp: null,
    mobileEl: null,
    scale: null,
    lay: null,
    selectedId: null,
    _raf: 0,

    init() {
      T.vp = document.getElementById('tl-viewport');
      T.mobileEl = document.getElementById('tl-mobile');
      T.bindDesktop();
      T.bindMobile();
    },

    /* ================= RENDER ================= */
    render(opts) {
      opts = opts || {};
      if (VNH.isMobile()) {
        T.vp.hidden = true;
        T.mobileEl.hidden = false;
        T.renderMobile();
        return;
      }
      T.vp.hidden = false;
      T.mobileEl.hidden = true;
      T.mobileEl.innerHTML = '';
      const keep = opts.keepCenterYear !== false && T.scale ? T.centerYear() : null;
      T.renderDesktop();
      if (keep !== null && opts.restore !== false) T.goToYear(keep, false, 0.5);
      T.updateProgress();
    },

    renderDesktop() {
      const st = VNH.state;
      const S = VNH.store;
      const scale = new TimeScale(st.zoom);
      const lanes = VNH.visibleLanes();
      const events = VNH.visibleEvents(lanes);
      const lay = layout({ scale, lanes, events, collapsed: st.collapsed, priorityOf: (l) => l.priority || 0 });
      T.scale = scale;
      T.lay = lay;

      const W = Math.ceil(scale.width + 280);
      const H = Math.max(lay.height + TOP + 60, T.vp.clientHeight - 2);
      const parts = [];
      parts.push(`<div class="tl-canvas" style="width:${W}px;height:${H}px">`);

      /* Dải giai đoạn (nền) */
      parts.push('<div class="tl-bands">');
      S.periods.forEach((p, i) => {
        const x0 = scale.x(p.t1), x1 = scale.x(p.t0);
        const active = st.periodId === p.id ? ' is-active' : '';
        parts.push(`<div class="tl-band${i % 2 ? ' alt' : ''}${active}" style="left:${x0}px;width:${Math.max(1, x1 - x0)}px"><span class="tl-band-label">${esc(p.shortName || p.name)}</span></div>`);
      });
      parts.push('</div>');

      /* Lưới dọc */
      const ticks = scale.ticks();
      parts.push('<div class="tl-grid">');
      ticks.forEach((t) => parts.push(`<i class="${t.major ? 'major' : ''}" style="left:${t.x}px"></i>`));
      parts.push('</div>');

      /* Trục năm (sticky) */
      parts.push(`<div class="tl-axis" style="width:${W}px">`);
      ticks.forEach((t) => parts.push(`<div class="tl-tick${t.major ? ' major' : ''}" style="left:${t.x}px"><span>${esc(U.formatYear(t.year))}</span></div>`));
      scale.breaks().forEach((b) =>
        parts.push(`<div class="tl-break" style="left:${b.x}px" title="Từ năm ${esc(U.formatYear(b.year))} trở về trước, tỷ lệ trục thời gian thay đổi (${(b.to / st.zoom).toFixed(2)} px/năm thay vì ${(b.from / st.zoom).toFixed(2)} px/năm ở mức zoom 100%)">≈</div>`)
      );
      parts.push(`<div class="tl-now" style="left:${scale.x(VNH.CONFIG.CURRENT_YEAR + 0.95)}px"><span>${VNH.CONFIG.CURRENT_YEAR}</span></div>`);
      parts.push('</div>');

      /* Đường nối (SVG) */
      parts.push(`<svg class="tl-links" width="${W}" height="${H}" aria-hidden="true"><g transform="translate(0,${TOP})">`);
      lay.connectors.forEach((c) => {
        const y1 = Math.min(c.y1, c.y2), y2 = Math.max(c.y1, c.y2);
        parts.push(`<line class="tl-conn" data-conn="${esc(c.evId)}" x1="${c.x}" y1="${y1}" x2="${c.x}" y2="${y2}"/>`);
      });
      parts.push('<g id="tl-sel-links"></g></g></svg>');

      /* Lanes */
      parts.push(`<div class="tl-lanes" style="top:${TOP}px">`);
      lay.lanes.forEach((b) => parts.push(T.laneHTML(b)));
      parts.push('</div>');

      if (!lay.lanes.length) {
        parts.push('<div class="tl-empty">Không có thực thể nào phù hợp với bộ lọc hiện tại. Hãy bật lại các đường timeline ở bảng “Thực thể lịch sử”.</div>');
      }
      parts.push('</div>');
      T.vp.innerHTML = parts.join('');
      if (T.selectedId) T.applySelection(T.selectedId);
    },

    laneHTML(b) {
      const lane = b.lane;
      const ent = lane.entity || {};
      const typeLabel = (VNH.ENUMS.entityType[ent.entityType] || {}).label || '';
      const w = Math.max(8, b.x1 - b.x0);
      const out = [];
      out.push(
        `<div class="lane${b.collapsed ? ' is-collapsed' : ''}" data-lane="${esc(lane.id)}" style="left:${b.x0}px;top:${b.y}px;width:${w}px;height:${b.row.h}px;--c:${lane.color}">`
      );
      out.push('<div class="lane-fill"></div><div class="lane-track"></div>');
      out.push(
        `<div class="lane-label"><button class="lane-toggle" data-collapse="${esc(lane.id)}" title="${b.collapsed ? 'Mở rộng' : 'Thu gọn'} đường timeline" aria-label="${b.collapsed ? 'Mở rộng' : 'Thu gọn'}">${b.collapsed ? '▸' : '▾'}</button>` +
          `<button class="lane-name" data-entity="${esc(lane.entityId)}" title="${esc(typeLabel)} — xem thông tin"><b>${esc(lane.displayName)}</b><small>${esc(lane.yearLabel || '')}${lane.spanText ? ' ' + esc(lane.spanText) : ''}${typeLabel ? ' · ' + esc(typeLabel) : ''}</small></button></div>`
      );
      b.items.forEach((it) => {
        const ev = it.ev;
        const left = it.x - b.x0;
        const span = Math.max(0, it.x2 - it.x);
        const range = ev.isRange && !it.ghost && span > 3;
        const cls = ['ev', `imp-${ev.importance}`, `cert-${ev.certainty}`];
        if (it.ghost) cls.push('is-ghost');
        if (it.compact) cls.push('is-compact');
        if (range) cls.push('is-range');
        const homeLane = VNH.store.laneByEntity.get(ev.primaryEntityId);
        const style = `left:${left}px;top:${it.cy}px${it.ghost && homeLane ? `;--hc:${homeLane.color}` : ''}`;
        const tip = `${ev.yearLabel} — ${ev.title}${it.ghost ? ` (sự kiện của: ${homeLane ? homeLane.displayName : ''})` : ''}`;
        let inner = '';
        if (range) inner += `<span class="ev-bar" style="width:${span}px"></span>`;
        inner += `<span class="ev-dot" style="left:${range ? span : 0}px"></span>`;
        if (!it.compact && !it.ghost) {
          inner += `<span class="ev-label" style="left:${(range ? span : 0) + 11}px"><em>${esc(ev.yearShort || ev.yearLabel)}</em>${esc(ev.shortTitle || ev.title)}</span>`;
        }
        out.push(`<button class="${cls.join(' ')}" data-ev="${esc(ev.id)}" style="${style}" title="${esc(tip)}" aria-label="${esc(tip)}">${inner}</button>`);
      });
      out.push('</div>');
      return out.join('');
    },

    /* ================= SELECTION ================= */
    applySelection(id) {
      T.selectedId = id;
      const root = VNH.isMobile() ? T.mobileEl : T.vp;
      root.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
      root.querySelectorAll('.tl-conn.is-hot').forEach((n) => n.classList.remove('is-hot'));
      if (!id) { T.drawSelectionLinks(null); return; }
      root.querySelectorAll(`[data-ev="${CSS.escape(id)}"]`).forEach((n) => n.classList.add('is-selected'));
      root.querySelectorAll(`[data-conn="${CSS.escape(id)}"]`).forEach((n) => n.classList.add('is-hot'));
      T.drawSelectionLinks(id);
    },

    drawSelectionLinks(id) {
      const g = T.vp.querySelector('#tl-sel-links');
      if (!g) return;
      if (!id || !T.lay) { g.innerHTML = ''; return; }
      const ev = VNH.store.eventById.get(id);
      const a = T.lay.pos.get(id);
      if (!ev || !a) { g.innerHTML = ''; return; }
      const ids = new Set([...ev.relatedEvents, ...(ev._backLinks || [])]);
      const paths = [];
      ids.forEach((oid) => {
        const b = T.lay.pos.get(oid);
        if (!b) return;
        const mx = (a.x + b.x) / 2;
        const my = Math.min(a.y, b.y) - 26 - Math.min(80, Math.abs(a.x - b.x) * 0.12);
        paths.push(`<path class="tl-sel-link" d="M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}"/><circle class="tl-sel-end" cx="${b.x}" cy="${b.y}" r="9"/>`);
      });
      g.innerHTML = paths.join('');
    },

    /** Đưa sự kiện vào tầm nhìn và làm nổi bật. Trả về false nếu sự kiện đang bị lọc ẩn */
    focusEvent(id, smooth) {
      if (VNH.isMobile()) {
        const li = T.mobileEl.querySelector(`.m-ev[data-ev="${CSS.escape(id)}"]`);
        T.applySelection(id);
        if (!li) return false;
        li.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
        return true;
      }
      if (!T.lay) return false;
      const p = T.lay.pos.get(id);
      T.applySelection(id);
      if (!p) return false;
      const w = T.vp.clientWidth, h = T.vp.clientHeight;
      T.vp.scrollTo({ left: Math.max(0, p.x - w * 0.42), top: Math.max(0, p.y + TOP - h / 2), behavior: smooth ? 'smooth' : 'auto' });
      return true;
    },

    /* ================= NAVIGATION ================= */
    centerYear() {
      if (!T.scale || !T.vp.clientWidth) return VNH.CONFIG.CURRENT_YEAR;
      return T.scale.year(T.vp.scrollLeft + T.vp.clientWidth * 0.5);
    },

    goToYear(year, smooth, frac) {
      if (VNH.isMobile()) return T.mobileGoToYear(year);
      if (!T.scale) return;
      frac = frac === undefined ? 0.12 : frac;
      const left = Math.max(0, T.scale.x(year) - T.vp.clientWidth * frac);
      T.vp.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
    },

    setZoom(z, anchorX) {
      const st = VNH.state;
      z = Math.min(14, Math.max(0.22, z));
      if (VNH.isMobile() || !T.scale) { st.zoom = z; return; }
      const ax = anchorX === undefined ? T.vp.clientWidth / 2 : anchorX;
      const year = T.scale.year(T.vp.scrollLeft + ax);
      const top = T.vp.scrollTop;
      st.zoom = z;
      T.render({ restore: false });
      T.vp.scrollLeft = T.scale.x(year) - ax;
      T.vp.scrollTop = top;
      VNH.App.updateZoomLabel();
    },

    /** Zoom để cả khoảng [t0,t1] nằm vừa khung nhìn */
    fitRange(t0, t1) {
      if (VNH.isMobile()) return;
      const base = new TimeScale(1);
      const w = T.vp.clientWidth || 1000;
      const span = Math.max(20, base.x(t0) - base.x(t1));
      VNH.state.zoom = Math.min(14, Math.max(0.22, (w * 0.86) / span));
      T.render({ restore: false });
      T.vp.scrollLeft = Math.max(0, T.scale.x(t1) - w * 0.06);
      T.vp.scrollTop = 0;
      VNH.App.updateZoomLabel();
    },

    /* ================= PROGRESS ================= */
    updateProgress() {
      const thumb = document.getElementById('progress-thumb');
      const label = document.getElementById('progress-label');
      if (!thumb) return;
      let year, frac;
      if (VNH.isMobile()) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        frac = max > 0 ? window.scrollY / max : 0;
        year = T._mobileYear !== undefined ? T._mobileYear : VNH.CONFIG.CURRENT_YEAR;
      } else {
        if (!T.scale) return;
        year = T.centerYear();
        frac = (T.vp.scrollLeft + T.vp.clientWidth / 2) / T.scale.width;
      }
      frac = Math.min(1, Math.max(0, frac));
      thumb.style.left = `${(frac * 100).toFixed(2)}%`;
      const y = Math.round(year);
      const p = VNH.store.periods.find((pp) => year >= pp.t0 && year < pp.t1);
      label.innerHTML = `Đang xem: <b>${esc(U.formatYear(y === 0 ? -1 : y))}</b>${p ? ` <span>· ${esc(p.name)}</span>` : ''}`;
    },

    progressJump(frac) {
      if (VNH.isMobile()) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: frac * max, behavior: 'smooth' });
        return;
      }
      if (!T.scale) return;
      T.vp.scrollTo({ left: Math.max(0, frac * T.scale.width - T.vp.clientWidth / 2), behavior: 'smooth' });
    },

    /* ================= DESKTOP INTERACTIONS ================= */
    bindDesktop() {
      const vp = T.vp;
      vp.addEventListener('click', (e) => {
        if (T._dragged) { T._dragged = false; return; }
        const evBtn = e.target.closest('[data-ev]');
        if (evBtn) { VNH.App.openEvent(evBtn.dataset.ev); return; }
        const col = e.target.closest('[data-collapse]');
        if (col) { VNH.Entities.toggleCollapse(col.dataset.collapse); return; }
        const ent = e.target.closest('[data-entity]');
        if (ent) { VNH.App.navigate('entity', ent.dataset.entity); }
      });

      vp.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const r = vp.getBoundingClientRect();
          T.setZoom(VNH.state.zoom * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left);
          return;
        }
        // Lăn chuột thường: cuộn lên/xuống giữa các đường (mặc định của trình duyệt).
        // Shift + lăn: đi theo thời gian (sang trái/phải).
        if (e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          vp.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : 1);
        }
      }, { passive: false });

      /* Kéo để di chuyển */
      let drag = null;
      vp.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.pointerType === 'touch') return;
        if (e.target.closest('button, a, input')) return;
        drag = { x: e.clientX, y: e.clientY, l: vp.scrollLeft, t: vp.scrollTop, moved: false, id: e.pointerId };
      });
      vp.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) {
          drag.moved = true;
          vp.classList.add('is-dragging');
          try { vp.setPointerCapture(drag.id); } catch (_) { /* ignore */ }
        }
        if (drag.moved) { vp.scrollLeft = drag.l - dx; vp.scrollTop = drag.t - dy; }
      });
      const end = () => {
        if (drag && drag.moved) T._dragged = true;
        drag = null;
        vp.classList.remove('is-dragging');
        setTimeout(() => (T._dragged = false), 0);
      };
      vp.addEventListener('pointerup', end);
      vp.addEventListener('pointercancel', end);

      vp.addEventListener('scroll', () => {
        if (T._raf) return;
        T._raf = requestAnimationFrame(() => { T._raf = 0; T.updateProgress(); });
      }, { passive: true });
    },

    /* ================= MOBILE ================= */
    renderMobile() {
      const st = VNH.state;
      const S = VNH.store;
      const lanes = VNH.visibleLanes();
      let events = VNH.visibleEvents(lanes);
      const tabEnt = st.mobileEntity && lanes.some((l) => l.entityId === st.mobileEntity) ? st.mobileEntity : null;
      if (tabEnt) events = events.filter((ev) => ev.primaryEntityId === tabEnt || ev.relatedEntityIds.includes(tabEnt));
      events = events.slice().sort((a, b) => b.t0 - a.t0 || b.t1 - a.t1);

      const laneWithEvents = lanes.filter((l) => l.events.length).sort((a, b) => b.t1 - a.t1 || a.order - b.order);
      const out = [];
      out.push('<div class="m-tabs" role="tablist" aria-label="Chọn thực thể">');
      out.push(`<button class="m-tab${!tabEnt ? ' on' : ''}" data-mtab="">Tất cả</button>`);
      laneWithEvents.forEach((l) => out.push(`<button class="m-tab${tabEnt === l.entityId ? ' on' : ''}" data-mtab="${esc(l.entityId)}" style="--c:${l.color}"><i></i>${esc(l.displayName)}</button>`));
      out.push('</div>');

      const periods = S.periods.slice().reverse();
      let any = false;
      periods.forEach((p) => {
        const evs = events.filter((ev) => ev.periodId === p.id);
        if (!evs.length) return;
        any = true;
        const cols = lanes.filter((l) => l.t0 < p.t1 && l.t1 >= p.t0).sort((a, b) => (a.priority || 0) - (b.priority || 0) || a.order - b.order).slice(0, 8);
        out.push(`<section class="m-period" data-period="${esc(p.id)}" data-year="${Math.round((p.t0 + Math.min(p.t1, VNH.CONFIG.CURRENT_YEAR)) / 2)}">`);
        out.push(`<header class="m-period-head"><h3>${esc(p.name)}</h3><span class="m-range">${esc(p.label || U.yearRangeLabel(Math.round(p.t0), p.end ? Math.floor(p.t1) : null))}</span>`);
        out.push('<div class="m-coexist"><span>Các thực thể cùng tồn tại:</span>');
        cols.forEach((l) => out.push(`<button data-entity="${esc(l.entityId)}" style="--c:${l.color}"><i></i>${esc(l.displayName)}</button>`));
        out.push('</div></header><ol class="m-events">');
        evs.forEach((ev) => {
          const home = S.laneByEntity.get(ev.primaryEntityId);
          const stripes = cols
            .map((l) => {
              const alive = l.t0 <= ev.t1 && l.t1 >= ev.t0;
              const own = l.entityId === ev.primaryEntityId;
              const rel = ev.relatedEntityIds.includes(l.entityId);
              return `<i class="${alive ? 'on' : ''}${own ? ' own' : ''}${rel ? ' rel' : ''}" style="--c:${l.color}" title="${esc(l.displayName)}"></i>`;
            })
            .join('');
          const cert = VNH.ENUMS.certainty[ev.certainty] || {};
          out.push(
            `<li class="m-ev imp-${ev.importance}" data-ev="${esc(ev.id)}" tabindex="0" role="button" aria-label="${esc(ev.yearLabel + ' — ' + ev.title)}">` +
              `<div class="m-stripes">${stripes}</div>` +
              `<div class="m-card" style="--c:${home ? home.color : '#c9a24a'}"><div class="m-year">${esc(ev.yearLabel)}</div><div class="m-title">${esc(ev.title)}</div>` +
              `<div class="m-meta"><span class="m-entity"><i></i>${esc(home ? home.displayName : '')}</span><span class="badge cert-${esc(ev.certainty)}">${esc(cert.short || '')}</span></div></div></li>`
          );
        });
        out.push('</ol></section>');
      });
      if (!any) out.push('<p class="tl-empty">Không có sự kiện nào phù hợp với bộ lọc hiện tại.</p>');
      T.mobileEl.innerHTML = out.join('');
      if (T.selectedId) T.applySelection(T.selectedId);

      /* Hiệu ứng xuất hiện khi cuộn + cập nhật năm đang xem */
      if (T._io) T._io.disconnect();
      if ('IntersectionObserver' in window) {
        T._io = new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('in');
              if (en.target.classList.contains('m-ev')) {
                const ev = VNH.store.eventById.get(en.target.dataset.ev);
                if (ev) { T._mobileYear = ev.t0; T.updateProgress(); }
              }
            }
          });
        }, { rootMargin: '0px 0px -30% 0px' });
        T.mobileEl.querySelectorAll('.m-ev').forEach((n) => T._io.observe(n));
      } else {
        T.mobileEl.querySelectorAll('.m-ev').forEach((n) => n.classList.add('in'));
      }
    },

    mobileGoToYear(year) {
      const items = [...T.mobileEl.querySelectorAll('.m-ev')];
      let best = null, bd = Infinity;
      items.forEach((n) => {
        const ev = VNH.store.eventById.get(n.dataset.ev);
        if (!ev) return;
        const d = Math.abs(ev.t0 - year);
        if (d < bd) { bd = d; best = n; }
      });
      if (best) best.scrollIntoView({ behavior: 'smooth', block: 'center' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    bindMobile() {
      const el = T.mobileEl;
      el.addEventListener('click', (e) => {
        const tab = e.target.closest('[data-mtab]');
        if (tab) { VNH.state.mobileEntity = tab.dataset.mtab || null; T.renderMobile(); return; }
        const ent = e.target.closest('[data-entity]');
        if (ent) { VNH.App.navigate('entity', ent.dataset.entity); return; }
        const li = e.target.closest('[data-ev]');
        if (li) VNH.App.openEvent(li.dataset.ev);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const li = e.target.closest('[data-ev]');
        if (li) { e.preventDefault(); VNH.App.openEvent(li.dataset.ev); }
      });
      window.addEventListener('scroll', () => {
        if (!VNH.isMobile() || T._raf) return;
        T._raf = requestAnimationFrame(() => { T._raf = 0; T.updateProgress(); });
      }, { passive: true });
    },
  });
})(window.VNH);
