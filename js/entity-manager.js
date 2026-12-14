/* =====================================================================
 * entity-manager.js — Danh sách thực thể lịch sử & bộ lọc
 *   - Bật/tắt từng đường timeline, thu gọn/mở rộng
 *   - "So sánh": chọn một hoặc nhiều thực thể để chỉ xem riêng chúng
 *   - Bộ lọc loại sự kiện, loại thực thể, mức độ xác thực
 * ===================================================================== */
(function (VNH) {
  'use strict';

  const U = VNH.util;
  const esc = U.esc;
  const TYPE_ORDER = ['state', 'dynasty', 'government', 'provisional-government', 'organization', 'movement', 'military'];

  /* ---------- Hàm lọc dùng chung cho mọi chế độ hiển thị ---------- */
  VNH.visibleLanes = function () {
    const st = VNH.state;
    const p = st.periodId ? VNH.store.periodById.get(st.periodId) : null;
    return VNH.store.lanes.filter((l) => {
      if (st.hiddenLanes.has(l.id)) return false;
      if (st.solo.size && !st.solo.has(l.id)) return false;
      if (l.entity && st.typesOff.has(l.entity.entityType)) return false;
      if (p && !(l.t0 < p.t1 && l.t1 >= p.t0)) return false;
      return true;
    });
  };

  VNH.eventPassesFilters = function (ev) {
    const st = VNH.state;
    if (st.catsOff.has(ev.category)) return false;
    if (st.certOff.has(ev.certainty)) return false;
    const p = st.periodId ? VNH.store.periodById.get(st.periodId) : null;
    if (p && !(ev.periodId === p.id || (ev.t0 < p.t1 && ev.t1 >= p.t0))) return false;
    return true;
  };

  VNH.visibleEvents = function (lanes) {
    const ents = new Set(lanes.map((l) => l.entityId));
    return VNH.store.events.filter(
      (ev) => (ents.has(ev.primaryEntityId) || ev.relatedEntityIds.some((id) => ents.has(id))) && VNH.eventPassesFilters(ev)
    );
  };

  const E = (VNH.Entities = {
    el: null,
    query: '',

    init() {
      E.el = document.getElementById('sidebar-body');
      E.el.addEventListener('change', E.onChange);
      E.el.addEventListener('click', E.onClick);
      E.el.addEventListener('input', (e) => {
        if (e.target.id === 'ent-filter') { E.query = e.target.value; E.renderList(); }
      });
      E.render();
    },

    render() {
      const S = VNH.store;
      const st = VNH.state;
      const html = [];
      html.push('<section class="side-sec">');
      html.push('<div class="side-head"><h2>Thực thể lịch sử</h2><span class="side-count" id="ent-count"></span></div>');
      html.push('<p class="side-help">Mỗi nhà nước, triều đại, chính quyền, tổ chức hay phong trào là một đường timeline riêng. Bấm <b>⊙</b> để chọn xem riêng/so sánh nhiều thực thể.</p>');
      html.push('<div class="side-tools"><input id="ent-filter" type="search" placeholder="Lọc danh sách…" aria-label="Lọc danh sách thực thể"><button class="chip" data-act="show-all" title="Bật lại mọi đường timeline, bỏ chọn giai đoạn, bỏ so sánh, mở rộng các đường đã thu gọn">Hiện tất cả</button><button class="chip" data-act="clear-solo" title="Thoát chế độ so sánh (chỉ có tác dụng khi đã bấm ⊙ chọn thực thể)">Bỏ so sánh</button></div>');
      html.push('<div id="ent-list"></div></section>');

      /* Bộ lọc */
      html.push('<section class="side-sec"><div class="side-head"><h2>Bộ lọc</h2><button class="chip" data-act="reset-filters">Đặt lại</button></div>');
      html.push('<h3 class="side-sub">Loại sự kiện</h3><div class="check-grid">');
      Object.entries(VNH.ENUMS.category).forEach(([k, v]) => {
        const n = S.events.filter((e) => e.category === k).length;
        if (!n) return;
        html.push(`<label class="check"><input type="checkbox" data-cat="${k}" ${st.catsOff.has(k) ? '' : 'checked'}><span>${esc(v.icon)} ${esc(v.label)}</span><em>${n}</em></label>`);
      });
      html.push('</div><h3 class="side-sub">Loại thực thể</h3><div class="check-grid">');
      TYPE_ORDER.forEach((k) => {
        const n = S.entities.filter((e) => e.entityType === k && e.lane).length;
        if (!n) return;
        html.push(`<label class="check" title="${esc(VNH.ENUMS.entityType[k].desc)}"><input type="checkbox" data-type="${k}" ${st.typesOff.has(k) ? '' : 'checked'}><span>${esc(VNH.ENUMS.entityType[k].label)}</span><em>${n}</em></label>`);
      });
      html.push('</div><h3 class="side-sub">Mức độ xác thực</h3><div class="check-grid">');
      Object.entries(VNH.ENUMS.certainty).forEach(([k, v]) => {
        const n = S.events.filter((e) => e.certainty === k).length;
        html.push(`<label class="check" title="${esc(v.desc)}"><input type="checkbox" data-cert="${k}" ${st.certOff.has(k) ? '' : 'checked'}><span><i class="badge-dot cert-${k}"></i>${esc(v.label)}</span><em>${n}</em></label>`);
      });
      html.push('</div></section>');
      E.el.innerHTML = html.join('');
      E.renderList();
    },

    renderList() {
      const S = VNH.store;
      const st = VNH.state;
      const p = st.periodId ? S.periodById.get(st.periodId) : null;
      const q = U.normalize(E.query);
      const list = document.getElementById('ent-list');
      if (!list) return;
      const html = [];
      let shown = 0;
      TYPE_ORDER.forEach((type) => {
        const lanes = S.lanes
          .filter((l) => l.entity && l.entity.entityType === type)
          .filter((l) => !p || (l.t0 < p.t1 && l.t1 >= p.t0))
          .filter((l) => !q || U.normalize(l.displayName + ' ' + (l.entity.name || '')).includes(q))
          .sort((a, b) => a.t0 - b.t0);
        if (!lanes.length) return;
        html.push(`<div class="ent-group"><h3 class="side-sub">${esc(VNH.ENUMS.entityType[type].label)}</h3>`);
        lanes.forEach((l) => {
          shown++;
          const off = st.hiddenLanes.has(l.id);
          const solo = st.solo.has(l.id);
          html.push(
            `<div class="ent-row${off ? ' is-off' : ''}${solo ? ' is-solo' : ''}" style="--c:${l.color}">` +
              `<label class="ent-main"><input type="checkbox" data-vis="${esc(l.id)}" ${off ? '' : 'checked'} aria-label="Hiển thị ${esc(l.displayName)}"><i class="sw"></i><span class="ent-name">${esc(l.displayName)}</span></label>` +
              `<span class="ent-years" title="${esc((l.yearLabel || '') + ' ' + (l.spanText || ''))}">${esc(l.yearLabel || '')}</span>` +
              `<button class="ent-btn${solo ? ' on' : ''}" data-solo="${esc(l.id)}" title="Chọn để xem riêng / so sánh" aria-pressed="${solo}">⊙</button>` +
              `<button class="ent-btn" data-info="${esc(l.entityId)}" title="Thông tin thực thể">i</button></div>`
          );
        });
        html.push('</div>');
      });
      if (!shown) html.push('<p class="side-help">Không có thực thể phù hợp.</p>');
      if (p) html.unshift(`<p class="side-note">Đang hiển thị các thực thể thuộc giai đoạn <b>${esc(p.name)}</b>.</p>`);
      if (st.solo.size) html.unshift(`<p class="side-note solo">Chế độ so sánh: chỉ hiển thị ${st.solo.size} thực thể đã chọn.</p>`);
      list.innerHTML = html.join('');
      const c = document.getElementById('ent-count');
      if (c) c.textContent = `${VNH.visibleLanes().length}/${S.lanes.length} đường`;
      const cs = E.el && E.el.querySelector('[data-act="clear-solo"]');
      if (cs) cs.classList.toggle('is-dim', !st.solo.size);
      const sa = E.el && E.el.querySelector('[data-act="show-all"]');
      if (sa) sa.classList.toggle('is-dim', !(st.hiddenLanes.size || st.solo.size || st.typesOff.size || st.collapsed.size || st.periodId || E.query));
    },

    onChange(e) {
      const t = e.target;
      const st = VNH.state;
      if (t.dataset.vis) {
        if (t.checked) st.hiddenLanes.delete(t.dataset.vis); else st.hiddenLanes.add(t.dataset.vis);
      } else if (t.dataset.cat) {
        if (t.checked) st.catsOff.delete(t.dataset.cat); else st.catsOff.add(t.dataset.cat);
      } else if (t.dataset.type) {
        if (t.checked) st.typesOff.delete(t.dataset.type); else st.typesOff.add(t.dataset.type);
      } else if (t.dataset.cert) {
        if (t.checked) st.certOff.delete(t.dataset.cert); else st.certOff.add(t.dataset.cert);
      } else return;
      E.changed();
    },

    onClick(e) {
      const b = e.target.closest('button');
      if (!b) return;
      const st = VNH.state;
      if (b.dataset.solo) {
        if (st.solo.has(b.dataset.solo)) st.solo.delete(b.dataset.solo); else st.solo.add(b.dataset.solo);
        st.hiddenLanes.delete(b.dataset.solo);
        E.changed();
      } else if (b.dataset.info) {
        VNH.App.navigate('entity', b.dataset.info);
      } else if (b.dataset.act === 'show-all') {
        const n0 = VNH.visibleLanes().length;
        st.hiddenLanes.clear(); st.solo.clear(); st.typesOff.clear(); st.collapsed.clear();
        E.query = '';
        E.render();
        if (st.periodId) VNH.App.selectPeriod('');
        else E.changed(true);
        const n1 = VNH.visibleLanes().length;
        VNH.App.toast(n1 > n0 ? `Đã hiện tất cả ${n1} đường timeline (thêm ${n1 - n0}).` : `Đang hiển thị đầy đủ ${n1} đường timeline.`);
      } else if (b.dataset.act === 'clear-solo') {
        if (!st.solo.size) { VNH.App.toast('Chưa chọn thực thể nào để so sánh. Bấm ⊙ cạnh tên thực thể để chọn.'); return; }
        const n = st.solo.size;
        st.solo.clear(); E.changed();
        VNH.App.toast(`Đã bỏ so sánh ${n} thực thể, hiển thị lại các đường khác.`);
      } else if (b.dataset.act === 'reset-filters') {
        st.catsOff.clear(); st.typesOff.clear(); st.certOff.clear();
        E.render(); E.changed(true);
      }
    },

    changed(skipList) {
      if (!skipList) E.renderList(); else E.renderList();
      VNH.Timeline.render();
      VNH.App.updateFilterBadge();
    },

    toggleCollapse(laneId) {
      const st = VNH.state;
      if (st.collapsed.has(laneId)) st.collapsed.delete(laneId); else st.collapsed.add(laneId);
      VNH.Timeline.render();
      E.renderList();
    },

    collapseAll(collapse) {
      const st = VNH.state;
      if (collapse) VNH.store.lanes.forEach((l) => st.collapsed.add(l.id));
      else st.collapsed.clear();
      VNH.Timeline.render();
      E.renderList();
    },

    /** Xem riêng một thực thể (từ panel chi tiết) */
    soloOnly(entityId) {
      const lane = VNH.store.laneByEntity.get(entityId);
      if (!lane) return;
      const st = VNH.state;
      st.solo = new Set([lane.id]);
      st.hiddenLanes.delete(lane.id);
      st.typesOff.delete(lane.entity.entityType);
      st.periodId = null;
      VNH.App.renderPeriodBar();
      E.renderList();
      VNH.Timeline.render({ restore: false });
      VNH.Timeline.goToYear(lane.t1, true, 0.08);
    },

    /** Bảo đảm lane của sự kiện đang hiển thị (dùng khi điều hướng từ tìm kiếm) */
    ensureEventVisible(ev) {
      const st = VNH.state;
      let changed = false;
      if (!VNH.eventPassesFilters(ev)) {
        st.catsOff.delete(ev.category); st.certOff.delete(ev.certainty);
        if (st.periodId && ev.periodId !== st.periodId) { st.periodId = null; VNH.App.renderPeriodBar(); }
        changed = true;
      }
      const lane = VNH.store.laneByEntity.get(ev.primaryEntityId);
      if (lane && !VNH.visibleLanes().includes(lane)) {
        st.hiddenLanes.delete(lane.id);
        if (st.solo.size) st.solo.add(lane.id);
        if (lane.entity) st.typesOff.delete(lane.entity.entityType);
        changed = true;
      }
      if (lane && st.collapsed.has(lane.id)) { st.collapsed.delete(lane.id); changed = true; }
      if (changed) { E.render(); VNH.App.updateFilterBadge(); }
      return changed;
    },
  });
})(window.VNH);
