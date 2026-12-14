/* =====================================================================
 * app.js — Khởi động ứng dụng, trạng thái, điều hướng (hash routing),
 * thanh giai đoạn, thanh công cụ, phím tắt.
 * ===================================================================== */
(function (VNH) {
  'use strict';

  const U = VNH.util;
  const esc = U.esc;

  /* Bắt lỗi JS để hiển thị/kiểm thử */
  window.__vnhErrors = window.__vnhErrors || [];
  window.addEventListener('error', (e) => {
    window.__vnhErrors.push(String(e.message || e) + (e.filename ? ` @ ${e.filename.split('/').pop()}:${e.lineno}` : ''));
    document.documentElement.setAttribute('data-js-errors', String(window.__vnhErrors.length));
  });

  VNH.state = {
    zoom: 1,
    periodId: null,
    hiddenLanes: new Set(),
    collapsed: new Set(),
    solo: new Set(),
    catsOff: new Set(),
    typesOff: new Set(),
    certOff: new Set(),
    mobileEntity: null,
  };

  const mq = window.matchMedia('(max-width: 760px)');
  VNH.isMobile = () => mq.matches;

  const App = (VNH.App = {
    navDepth: 0,

    init() {
      const S = VNH.buildStore();
      document.getElementById('current-year').textContent = VNH.CONFIG.CURRENT_YEAR;
      document.getElementById('stat-events').textContent = S.events.length;
      document.getElementById('stat-people').textContent = S.people.length;
      document.getElementById('stat-entities').textContent = S.lanes.length;
      document.getElementById('stat-sources').textContent = Object.keys(S.sources).length;

      VNH.Timeline.init();
      VNH.Entities.init();
      VNH.Search.init();
      VNH.Detail.init();
      App.renderPeriodBar();
      App.bindToolbar();
      App.bindKeys();

      VNH.Timeline.render({ restore: false });
      // desktop: đặt trục về năm hiện tại; mobile: giữ trang ở đầu (đã là năm hiện tại)
      if (!VNH.isMobile()) VNH.Timeline.goToYear(VNH.CONFIG.CURRENT_YEAR + 1, false, 0);
      App.updateZoomLabel();
      App.updateFilterBadge();
      App.renderProgressPeriods();

      window.addEventListener('hashchange', () => { App.navDepth++; App.route(); });
      App.route(true);

      let rt = 0;
      window.addEventListener('resize', () => {
        clearTimeout(rt);
        rt = setTimeout(() => VNH.Timeline.render(), 150);
      });
      const onMq = () => { VNH.Timeline.render({ restore: false }); App.renderProgressPeriods(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);

      document.body.classList.add('is-ready');
    },

    /* ---------------- Routing ---------------- */
    navigate(type, id) {
      const h = `#/${type}/${encodeURIComponent(id)}`;
      if (location.hash === h) App.route(); else location.hash = h;
    },

    route(initial) {
      const m = /^#\/(event|person|entity|place|about|sources)\/(.+)$/.exec(location.hash);
      if (!m) { VNH.Detail.close(); VNH.Timeline.applySelection(null); return; }
      const type = m[1];
      const id = decodeURIComponent(m[2]);
      const S = VNH.store;
      if (type === 'event') {
        const ev = S.eventById.get(id);
        if (!ev) return App.notFound(id);
        VNH.Detail.showEvent(ev);
        App.locate(id, !initial);
      } else if (type === 'person') {
        const p = S.personById.get(id);
        if (!p) return App.notFound(id);
        VNH.Detail.showPerson(p);
      } else if (type === 'entity') {
        const en = S.entityById.get(id);
        if (!en) return App.notFound(id);
        VNH.Detail.showEntity(en);
      } else if (type === 'place') {
        VNH.Detail.showPlace(id);
      } else if (type === 'about') {
        VNH.Detail.showAbout();
      } else if (type === 'sources') {
        VNH.Detail.showSources();
      }
    },

    notFound(id) {
      App.toast(`Không tìm thấy bản ghi “${id}”.`);
      VNH.Detail.close();
    },

    openEvent(id) {
      App.navigate('event', id);
    },

    /** Định vị một sự kiện trên timeline (bật lại lane/bộ lọc nếu cần) */
    locate(id, smooth) {
      const ev = VNH.store.eventById.get(id);
      if (!ev) return;
      const changed = VNH.Entities.ensureEventVisible(ev);
      if (changed) {
        VNH.Timeline.render({ restore: false });
        App.toast('Đã bật lại đường timeline/bộ lọc để hiển thị sự kiện.');
      }
      // chờ panel mở xong (thay đổi bề rộng khung nhìn) rồi mới cuộn
      requestAnimationFrame(() => VNH.Timeline.focusEvent(id, smooth !== false));
    },

    back() {
      if (App.navDepth > 0) { App.navDepth -= 2; history.back(); }
      else App.closeDetail();
    },

    closeDetail() {
      VNH.Detail.close();
      VNH.Timeline.applySelection(null);
      if (location.hash) {
        history.pushState('', document.title, location.pathname + location.search);
        App.navDepth = 0;
      }
    },

    /** Danh sách sự kiện dùng cho nút trước/sau (theo bộ lọc hiện hành) */
    stepList() {
      const lanes = VNH.visibleLanes();
      return VNH.visibleEvents(lanes);
    },

    stepEvent(d) {
      const cur = VNH.Detail.current;
      const list = App.stepList();
      if (!list.length) return;
      let i;
      if (cur && cur.kind === 'event') {
        const ev = VNH.store.eventById.get(cur.id);
        i = list.indexOf(ev);
        if (i === -1) {
          // sự kiện hiện tại bị lọc: tìm sự kiện gần nhất theo thời gian
          i = list.findIndex((e) => e.t0 >= ev.t0);
          if (d < 0) i -= 1;
          i = Math.max(0, Math.min(list.length - 1, i === -2 ? list.length - 1 : i));
        } else i = Math.max(0, Math.min(list.length - 1, i + d));
      } else {
        // không có sự kiện đang mở: chọn sự kiện gần tâm khung nhìn
        const y = VNH.Timeline.centerYear();
        i = list.findIndex((e) => e.t0 >= y);
        if (i < 0) i = list.length - 1;
      }
      App.openEvent(list[i].id);
    },

    goToYear(y) {
      if (VNH.state.periodId) {
        const p = VNH.store.periodById.get(VNH.state.periodId);
        if (!(y >= p.t0 && y < p.t1)) { VNH.state.periodId = null; App.renderPeriodBar(); VNH.Entities.renderList(); VNH.Timeline.render({ restore: false }); }
      }
      VNH.Timeline.goToYear(y + 0.5, true, 0.4);
      App.toast(`Năm ${U.formatYear(y)}`);
    },

    /* ---------------- Giai đoạn ---------------- */
    renderPeriodBar() {
      const S = VNH.store;
      const bar = document.getElementById('period-bar');
      const st = VNH.state;
      const items = S.periods.slice().reverse();
      bar.innerHTML =
        `<button class="period${!st.periodId ? ' on' : ''}" data-period=""><b>Toàn bộ</b><small>${VNH.CONFIG.CURRENT_YEAR} → Hùng Vương</small></button>` +
        items.map((p) => `<button class="period${st.periodId === p.id ? ' on' : ''}" data-period="${esc(p.id)}" title="${esc(p.description || p.name)}"><b>${esc(p.shortName || p.name)}</b><small>${esc(p.label)}${p.spanText ? ' ' + esc(p.spanText) : ''}</small></button>`).join('');
      const on = bar.querySelector('.on');
      // chỉ cuộn ngang thanh giai đoạn, không làm trang cuộn dọc
      if (on) {
        const l = on.offsetLeft - bar.offsetLeft, r = l + on.offsetWidth;
        if (l < bar.scrollLeft) bar.scrollLeft = Math.max(0, l - 16);
        else if (r > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = r - bar.clientWidth + 16;
      }
    },

    selectPeriod(id) {
      const st = VNH.state;
      st.periodId = id || null;
      App.renderPeriodBar();
      VNH.Entities.renderList();
      if (!id) {
        st.zoom = 1;
        VNH.Timeline.render({ restore: false });
        VNH.Timeline.goToYear(VNH.CONFIG.CURRENT_YEAR + 1, true, 0);
      } else {
        const p = VNH.store.periodById.get(id);
        if (VNH.isMobile()) { VNH.Timeline.render(); window.scrollTo({ top: document.getElementById('timeline-wrap').offsetTop - 8, behavior: 'smooth' }); }
        else VNH.Timeline.fitRange(p.t0, Math.min(p.t1, VNH.CONFIG.CURRENT_YEAR + 1));
      }
      App.updateZoomLabel();
      App.updateFilterBadge();
    },

    renderProgressPeriods() {
      const track = document.getElementById('progress-periods');
      if (!track) return;
      const S = VNH.store;
      const scale = new VNH.Engine.TimeScale(1);
      track.innerHTML = S.periods
        .map((p, i) => {
          const a = scale.x(p.t1) / scale.width, b = scale.x(p.t0) / scale.width;
          return `<i class="${i % 2 ? 'alt' : ''}" style="left:${(a * 100).toFixed(2)}%;width:${((b - a) * 100).toFixed(2)}%" title="${esc(p.name)}"></i>`;
        })
        .join('');
    },

    /* ---------------- Thanh công cụ ---------------- */
    bindToolbar() {
      const $ = (id) => document.getElementById(id);
      $('period-bar').addEventListener('click', (e) => {
        const b = e.target.closest('[data-period]');
        if (b) App.selectPeriod(b.dataset.period);
      });
      $('btn-zoom-in').addEventListener('click', () => VNH.Timeline.setZoom(VNH.state.zoom * 1.4));
      $('btn-zoom-out').addEventListener('click', () => VNH.Timeline.setZoom(VNH.state.zoom / 1.4));
      $('btn-zoom-reset').addEventListener('click', () => VNH.Timeline.setZoom(1));
      $('btn-today').addEventListener('click', () => {
        if (VNH.state.periodId) App.selectPeriod('');
        VNH.Timeline.goToYear(VNH.CONFIG.CURRENT_YEAR + 1, true, 0);
        if (VNH.isMobile()) window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      $('btn-prev').addEventListener('click', () => App.stepEvent(-1));
      $('btn-next').addEventListener('click', () => App.stepEvent(1));
      $('btn-collapse').addEventListener('click', (e) => {
        const collapse = e.currentTarget.getAttribute('aria-pressed') !== 'true';
        e.currentTarget.setAttribute('aria-pressed', String(collapse));
        e.currentTarget.querySelector('span').textContent = collapse ? 'Mở rộng tất cả' : 'Thu gọn tất cả';
        VNH.Entities.collapseAll(collapse);
      });
      $('btn-sidebar').addEventListener('click', () => {
        const open = !document.body.classList.contains('sidebar-open');
        document.body.classList.toggle('sidebar-open', open);
        $('btn-sidebar').setAttribute('aria-expanded', String(open));
        setTimeout(() => VNH.Timeline.render(), 260);
      });
      $('sidebar-close').addEventListener('click', () => {
        document.body.classList.remove('sidebar-open');
        $('btn-sidebar').setAttribute('aria-expanded', 'false');
        setTimeout(() => VNH.Timeline.render(), 260);
      });
      $('btn-about').addEventListener('click', () => App.navigate('about', 'about'));
      $('progress-track').addEventListener('click', (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        VNH.Timeline.progressJump((e.clientX - r.left) / r.width);
      });
      if (window.innerWidth > 1180) {
        document.body.classList.add('sidebar-open');
        $('btn-sidebar').setAttribute('aria-expanded', 'true');
      }
    },

    updateZoomLabel() {
      const el = document.getElementById('btn-zoom-reset');
      if (el) el.textContent = `${Math.round(VNH.state.zoom * 100)}%`;
    },

    updateFilterBadge() {
      const st = VNH.state;
      const n = st.hiddenLanes.size + st.solo.size + st.catsOff.size + st.typesOff.size + st.certOff.size;
      const b = document.getElementById('filter-badge');
      if (b) { b.textContent = n; b.hidden = !n; }
    },

    bindKeys() {
      document.addEventListener('keydown', (e) => {
        const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName);
        if (e.key === '/' && !typing) { e.preventDefault(); document.getElementById('search-input').focus(); return; }
        if (typing) return;
        if (e.key === 'Escape') { if (VNH.Detail.current) App.closeDetail(); else document.body.classList.remove('sidebar-open'); }
        else if (e.key === 'ArrowRight' && !e.altKey) { if (VNH.Detail.current && VNH.Detail.current.kind === 'event') { e.preventDefault(); App.stepEvent(1); } }
        else if (e.key === 'ArrowLeft' && !e.altKey) { if (VNH.Detail.current && VNH.Detail.current.kind === 'event') { e.preventDefault(); App.stepEvent(-1); } }
        else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key) && !VNH.isMobile()) {
          const vp = document.getElementById('tl-viewport');
          if (!vp) return;
          e.preventDefault();
          const page = vp.clientHeight * 0.85;
          const d = { ArrowDown: 80, ArrowUp: -80, PageDown: page, PageUp: -page }[e.key];
          if (e.key === 'Home') vp.scrollTo({ top: 0, behavior: 'smooth' });
          else if (e.key === 'End') vp.scrollTo({ top: vp.scrollHeight, behavior: 'smooth' });
          else vp.scrollBy({ top: d, behavior: 'smooth' });
        }
        else if ((e.key === '+' || e.key === '=') && !e.ctrlKey) VNH.Timeline.setZoom(VNH.state.zoom * 1.4);
        else if (e.key === '-' && !e.ctrlKey) VNH.Timeline.setZoom(VNH.state.zoom / 1.4);
      });
    },

    toast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(App._tt);
      App._tt = setTimeout(() => t.classList.remove('show'), 2400);
    },
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', App.init);
  else App.init();
})(window.VNH);
