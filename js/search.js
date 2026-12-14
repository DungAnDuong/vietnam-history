/* =====================================================================
 * search.js — Tìm kiếm không phân biệt hoa/thường & dấu tiếng Việt
 *   Tìm: sự kiện, nhân vật, nhà nước/chính quyền/triều đại, địa danh, năm
 * ===================================================================== */
(function (VNH) {
  'use strict';

  const U = VNH.util;
  const esc = U.esc;
  const norm = U.normalize;

  const Search = (VNH.Search = {
    index: [],
    input: null,
    box: null,
    items: [],
    active: -1,

    init() {
      Search.input = document.getElementById('search-input');
      Search.box = document.getElementById('search-results');
      Search.buildIndex();

      let timer = 0;
      Search.input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => Search.run(Search.input.value), 80);
      });
      Search.input.addEventListener('focus', () => { if (Search.input.value.trim()) Search.run(Search.input.value); });
      Search.input.addEventListener('keydown', Search.onKey);
      Search.box.addEventListener('mousedown', (e) => e.preventDefault());
      Search.box.addEventListener('click', (e) => {
        const it = e.target.closest('[data-idx]');
        if (it) Search.choose(+it.dataset.idx);
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.header-search')) Search.close();
      });
    },

    buildIndex() {
      const S = VNH.store;
      const idx = [];
      S.events.forEach((ev) => {
        const people = ev.people.map((p) => (S.personById.get(p.personId) || {}).name || '').join(' ');
        idx.push({
          type: 'event', id: ev.id,
          label: ev.title, sub: `${ev.yearLabel} · ${(S.entityById.get(ev.primaryEntityId) || {}).name || ''}`,
          key: norm(`${ev.title} ${ev.shortTitle || ''} ${(ev.aliases || []).join(' ')}`),
          extra: norm(`${ev.yearLabel} ${ev.location || ''} ${(ev.placeList || []).join(' ')} ${people} ${(ev.keywords || []).join(' ')}`),
          t0: ev.t0, t1: ev.t1, ev,
        });
      });
      S.people.forEach((p) => {
        idx.push({
          type: 'person', id: p.id,
          label: p.name, sub: `${p.lifeLabel || U.yearRangeLabel(p.birthYear, p.deathYear)}${p.hometown ? ' · ' + p.hometown : ''}`,
          key: norm(`${p.name} ${(p.altNames || []).join(' ')}`),
          extra: norm(`${(p.positions || []).join(' ')} ${p.hometown || ''}`),
        });
      });
      S.entities.forEach((en) => {
        const type = (VNH.ENUMS.entityType[en.entityType] || {}).label || '';
        idx.push({
          type: 'entity', id: en.id,
          label: en.name, sub: `${type} · ${U.yearRangeLabel(en.startYear, en.endYear)}`,
          key: norm(`${en.name} ${(en.altNames || []).join(' ')} ${en.lane ? en.lane.displayName : ''}`),
          extra: norm(`${type} ${en.territory || ''} ${en.capital || ''}`),
        });
      });
      S.places.forEach((ids, name) => {
        idx.push({ type: 'place', id: name, label: name, sub: `${ids.length} sự kiện`, key: norm(name), extra: '' });
      });
      Search.index = idx;
    },

    /** Phân tích truy vấn năm: "1963", "257 TCN", "thế kỷ 15" không hỗ trợ — chỉ năm cụ thể */
    parseYear(q) {
      const m = /^(\d{1,4})\s*(tcn|trcn|truoc cong nguyen|bc|bce)?$/.exec(q);
      if (!m) return null;
      const y = parseInt(m[1], 10);
      if (!y) return null;
      return m[2] ? -y : y;
    },

    query(raw) {
      const q = norm(raw);
      if (!q) return [];
      const tokens = q.split(' ');
      const res = [];
      const year = Search.parseYear(q);
      if (year !== null && year <= VNH.CONFIG.CURRENT_YEAR) {
        res.push({ type: 'year', id: String(year), label: `Đi đến năm ${U.formatYear(year)} trên timeline`, sub: 'Điều hướng trục thời gian', score: 1000 });
        Search.index.forEach((it) => {
          if (it.type !== 'event') return;
          if (Math.floor(it.t0) <= year && Math.floor(it.t1) >= year) res.push(Object.assign({}, it, { score: 900 - (it.t1 - it.t0) }));
        });
      }
      Search.index.forEach((it) => {
        if (res.some((r) => r.type === it.type && r.id === it.id)) return;
        const hay = it.key + ' ' + it.extra;
        if (!tokens.every((t) => hay.includes(t))) return;
        let score = 10;
        if (it.key === q) score += 120;
        if (it.key.startsWith(q)) score += 60;
        if ((' ' + it.key).includes(' ' + q)) score += 40;
        tokens.forEach((t) => { if (it.key.includes(t)) score += 8; });
        if (it.type === 'entity') score += 6;
        if (it.type === 'person') score += 4;
        if (it.ev) score += it.ev.importance * 2;
        res.push(Object.assign({}, it, { score }));
      });
      return res.sort((a, b) => b.score - a.score).slice(0, 40);
    },

    run(raw) {
      const results = Search.query(raw);
      Search.items = results;
      Search.active = results.length ? 0 : -1;
      if (!raw.trim()) { Search.close(); return; }
      const groups = [
        ['year', 'Năm'],
        ['event', 'Sự kiện'],
        ['person', 'Nhân vật'],
        ['entity', 'Nhà nước · Triều đại · Chính quyền · Tổ chức'],
        ['place', 'Địa danh'],
      ];
      const html = [];
      if (!results.length) {
        html.push(`<div class="sr-empty">Không tìm thấy kết quả cho “${esc(raw)}”. Thử từ khóa không dấu hoặc tên ngắn hơn.</div>`);
      }
      groups.forEach(([type, title]) => {
        const items = results.map((r, i) => [r, i]).filter(([r]) => r.type === type);
        if (!items.length) return;
        html.push(`<div class="sr-group"><div class="sr-title">${esc(title)} <em>${items.length}</em></div>`);
        items.slice(0, type === 'event' ? 14 : 8).forEach(([r, i]) => {
          html.push(`<button class="sr-item${i === Search.active ? ' on' : ''}" data-idx="${i}" role="option"><b>${Search.highlight(r.label, raw)}</b><small>${esc(r.sub || '')}</small></button>`);
        });
        html.push('</div>');
      });
      Search.box.innerHTML = html.join('');
      Search.box.hidden = false;
      Search.input.setAttribute('aria-expanded', 'true');
    },

    highlight(label, raw) {
      const q = norm(raw);
      if (!q) return esc(label);
      // tìm vị trí khớp trên chuỗi đã bỏ dấu (độ dài ký tự tương ứng 1-1 sau NFC)
      const chars = [...label];
      const plain = chars.map((c) => norm(c) || ' ').map((c) => c[0] || ' ').join('');
      const pos = plain.indexOf(q.split(' ')[0]);
      if (pos < 0) return esc(label);
      const len = q.split(' ')[0].length;
      return esc(chars.slice(0, pos).join('')) + '<mark>' + esc(chars.slice(pos, pos + len).join('')) + '</mark>' + esc(chars.slice(pos + len).join(''));
    },

    onKey(e) {
      if (Search.box.hidden && e.key !== 'Enter') return;
      const n = Search.items.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); Search.move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); Search.move(-1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (Search.box.hidden) Search.run(Search.input.value);
        else if (Search.active >= 0 && Search.active < n) Search.choose(Search.active);
      } else if (e.key === 'Escape') { Search.close(); Search.input.blur(); }
    },

    move(d) {
      const btns = [...Search.box.querySelectorAll('.sr-item')];
      if (!btns.length) return;
      const order = btns.map((b) => +b.dataset.idx);
      let k = order.indexOf(Search.active);
      k = (k + d + order.length) % order.length;
      Search.active = order[k];
      btns.forEach((b) => b.classList.toggle('on', +b.dataset.idx === Search.active));
      btns[k].scrollIntoView({ block: 'nearest' });
    },

    choose(i) {
      const r = Search.items[i];
      if (!r) return;
      Search.close();
      Search.input.blur();
      if (r.type === 'event') VNH.App.openEvent(r.id, { fromSearch: true });
      else if (r.type === 'year') VNH.App.goToYear(parseInt(r.id, 10));
      else VNH.App.navigate(r.type, r.id);
    },

    close() {
      if (!Search.box) return;
      Search.box.hidden = true;
      Search.input.setAttribute('aria-expanded', 'false');
    },
  });
})(window.VNH);
