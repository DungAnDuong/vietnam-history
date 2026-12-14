/* =====================================================================
 * event-detail.js — Panel chi tiết: sự kiện, nhân vật, thực thể, địa danh,
 * giới thiệu và danh mục nguồn tham khảo.
 * Mọi liên kết bên trong panel đều điều hướng qua hash (#/event/<id>…)
 * nên nút Back của trình duyệt hoạt động.
 * ===================================================================== */
(function (VNH) {
  'use strict';

  const U = VNH.util;
  const esc = U.esc;
  const EN = VNH.ENUMS;

  /* ---------- Tiện ích hiển thị ---------- */
  const href = (type, id) => `#/${type}/${encodeURIComponent(id)}`;

  /** Liên kết nội tuyến trong văn bản: [[event:id|chữ hiển thị]] */
  function inline(s) {
    return esc(s).replace(/\[\[(event|person|entity|place):([^|\]]+)\|([^\]]+)\]\]/g, (m, t, id, text) => {
      return `<a class="ilink" href="${href(t, id)}">${text}</a>`;
    });
  }

  function rich(v) {
    if (v === null || v === undefined || v === '') return '';
    const arr = Array.isArray(v) ? v : [v];
    return arr.map((p) => `<p>${inline(p)}</p>`).join('');
  }

  function list(arr) {
    if (!arr || !arr.length) return '';
    return `<ul class="dv-list">${arr.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
  }

  function certBadge(c, note) {
    const d = EN.certainty[c] || { label: c, desc: '' };
    return `<span class="badge cert-${esc(c)}" title="${esc(d.desc + (note ? ' — ' + note : ''))}">${esc(d.label)}</span>`;
  }

  function entityChip(id) {
    const S = VNH.store;
    const en = S.entityById.get(id);
    if (!en) return '';
    const lane = en.lane;
    return `<a class="ent-chip" href="${href('entity', id)}" style="--c:${lane ? lane.color : '#b08d57'}"><i></i>${esc(lane ? lane.displayName : en.name)}</a>`;
  }

  function eventLink(ev, extra) {
    const lane = VNH.store.laneByEntity.get(ev.primaryEntityId);
    return `<a class="ev-link" href="${href('event', ev.id)}" style="--c:${lane ? lane.color : '#b08d57'}"><span class="ev-link-y">${esc(ev.yearLabel)}</span><span class="ev-link-t">${esc(ev.title)}</span>${extra ? `<span class="ev-link-x">${esc(extra)}</span>` : ''}</a>`;
  }

  function section(title, body, cls) {
    if (!body) return '';
    return `<section class="dv-sec ${cls || ''}"><h3>${esc(title)}</h3>${body}</section>`;
  }

  function sourcesHTML(sources) {
    if (!sources || !sources.length) {
      return section('Nguồn tham khảo', '<p class="dv-warn">Chưa có nguồn tham khảo cho bản ghi này — nội dung cần được kiểm chứng.</p>');
    }
    const items = sources.map((s, i) => {
      const bits = [];
      bits.push(`<b>${esc(s.title || '')}</b>`);
      if (s.author) bits.push(esc(s.author));
      if (s.publisher) bits.push(esc(s.publisher));
      if (s.year) bits.push(esc(s.year));
      const url = s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Liên kết ↗</a>` : '';
      const loc = s.locator ? `<div class="src-loc">Vị trí: ${esc(s.locator)}</div>` : '';
      const note = s.note ? `<div class="src-note">Nguồn hỗ trợ: ${esc(s.note)}</div>` : '';
      const kind = s.kind ? `<span class="src-kind">${esc(s.kind)}</span>` : '';
      return `<li><span class="src-n">${i + 1}</span><div>${kind}${bits.join('. ')}.${url}${loc}${note}</div></li>`;
    });
    return section('Nguồn tham khảo', `<ol class="src-list">${items.join('')}</ol>`, 'dv-sources');
  }

  const D = (VNH.Detail = {
    panel: null,
    body: null,
    current: null,

    init() {
      D.panel = document.getElementById('detail-panel');
      D.body = document.getElementById('detail-body');
      document.getElementById('dp-close').addEventListener('click', () => VNH.App.closeDetail());
      document.getElementById('dp-back').addEventListener('click', () => VNH.App.back());
      document.getElementById('dp-prev').addEventListener('click', () => VNH.App.stepEvent(-1));
      document.getElementById('dp-next').addEventListener('click', () => VNH.App.stepEvent(1));
      D.body.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        const act = b.dataset.act;
        if (act === 'solo') { VNH.Entities.soloOnly(b.dataset.id); if (VNH.isMobile()) VNH.App.closeDetail(); }
        else if (act === 'period') VNH.App.selectPeriod(b.dataset.id);
        else if (act === 'goto-entity') {
          const lane = VNH.store.laneByEntity.get(b.dataset.id);
          if (lane) {
            VNH.state.hiddenLanes.delete(lane.id);
            VNH.Timeline.render();
            VNH.Timeline.goToYear(lane.t1, true, 0.08);
            if (VNH.isMobile()) VNH.App.closeDetail();
          }
        } else if (act === 'locate') {
          VNH.App.locate(b.dataset.id);
        }
      });
    },

    open(html, kind, id) {
      D.current = { kind, id };
      D.body.innerHTML = html;
      D.body.scrollTop = 0;
      D.panel.classList.add('is-open');
      D.panel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('detail-open');
      const isEv = kind === 'event';
      document.getElementById('dp-prev').hidden = !isEv;
      document.getElementById('dp-next').hidden = !isEv;
      document.getElementById('dp-kind').textContent =
        { event: 'Sự kiện', person: 'Nhân vật', entity: 'Thực thể lịch sử', place: 'Địa danh', about: 'Giới thiệu', sources: 'Nguồn tham khảo' }[kind] || '';
      D.body.querySelectorAll('.dv-sec').forEach((s, i) => (s.style.animationDelay = `${Math.min(i, 8) * 30}ms`));
    },

    close() {
      D.current = null;
      D.panel.classList.remove('is-open');
      D.panel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('detail-open');
    },

    /* ================= SỰ KIỆN ================= */
    showEvent(ev) {
      const S = VNH.store;
      const cat = EN.category[ev.category] || { label: ev.category, icon: '•' };
      const lane = S.laneByEntity.get(ev.primaryEntityId);
      const h = [];
      h.push(`<article class="dv dv-event" style="--c:${lane ? lane.color : '#b08d57'}">`);
      h.push(`<div class="dv-kicker"><span class="badge cat">${esc(cat.icon)} ${esc(cat.label)}</span>${certBadge(ev.certainty, ev.certaintyNote)}${ev.importance >= 3 ? '<span class="badge major">Mốc lớn</span>' : ''}</div>`);
      h.push(`<h2 class="dv-title">${esc(ev.title)}</h2>`);
      h.push(`<div class="dv-date">${esc(ev.yearLabel)}</div>`);

      /* A. Thông tin cơ bản */
      const dateTxt = ev.end ? `${U.formatDate(ev.start)} – ${U.formatDate(ev.end)}` : U.formatDate(ev.start);
      const meta = [
        ['Thời gian', esc(ev.dateNote ? `${dateTxt} (${ev.dateNote})` : dateTxt)],
        ['Địa điểm', ev.location ? ev.placeList.map((p) => `<a class="ilink" href="${href('place', p)}">${esc(p)}</a>`).join(', ') : '<span class="muted">Chưa xác định</span>'],
        ['Giai đoạn', ev.period ? `<button class="linkish" data-act="period" data-id="${esc(ev.period.id)}">${esc(ev.period.name)}</button>` : '—'],
        ['Thực thể chính', entityChip(ev.primaryEntityId)],
        ['Thực thể liên quan', ev.relatedEntityIds.length ? ev.relatedEntityIds.map(entityChip).join(' ') : '<span class="muted">—</span>'],
        ['Loại sự kiện', esc(cat.label)],
        ['Mức độ xác thực', `${certBadge(ev.certainty)}${ev.certaintyNote ? `<div class="dv-cnote">${inline(ev.certaintyNote)}</div>` : ''}`],
      ];
      h.push(`<dl class="dv-meta">${meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`);
      h.push(`<div class="dv-actions"><button class="btn-sm" data-act="locate" data-id="${esc(ev.id)}">◎ Định vị trên timeline</button></div>`);
      if (ev.summary) h.push(`<p class="dv-lead">${inline(ev.summary)}</p>`);

      /* B. Nội dung lịch sử */
      const causes = ev.causes || {};
      const blocks = [
        ['Bối cảnh lịch sử', rich(ev.background)],
        ['Nguyên nhân sâu xa', rich(causes.deep)],
        ['Nguyên nhân trực tiếp', rich(causes.direct)],
        ['Diễn biến', D.developmentHTML(ev.development)],
        ['Kết quả', rich(ev.results)],
        ['Ý nghĩa lịch sử', rich(ev.significance)],
        ['Tác động', rich(ev.impact)],
      ];
      const missing = blocks.filter(([, b]) => !b).map(([t]) => t);
      blocks.forEach(([t, b]) => h.push(section(t, b)));

      if (ev.perspectives && ev.perspectives.length) {
        h.push(section('Các quan điểm, cách diễn giải và vấn đề còn tranh luận',
          `<p class="dv-hint">Phần này phân biệt các nhận định/diễn giải của từng nguồn với những sự kiện đã được xác nhận.</p>` +
          ev.perspectives.map((p) => `<div class="persp"><div class="persp-h">${esc(p.label)}</div>${rich(p.text)}${p.source ? `<div class="persp-src">Nguồn: ${esc(D.sourceShort(p.source))}</div>` : ''}</div>`).join(''), 'dv-persp'));
      }

      /* C. Nhân vật */
      if (ev.people.length) {
        const cards = ev.people.map((pp) => {
          const p = S.personById.get(pp.personId);
          if (!p) return '';
          return `<div class="pcard"><a class="pcard-h" href="${href('person', p.id)}"><b>${esc(p.name)}</b><span>${esc(p.lifeLabel || U.yearRangeLabel(p.birthYear, p.deathYear))}${p.hometown ? ' · ' + esc(p.hometown) : ''}</span></a>` +
            (pp.position ? `<div class="pcard-r"><em>Chức vụ lúc đó:</em> ${inline(pp.position)}</div>` : '') +
            (pp.role ? `<div class="pcard-r"><em>Vai trò:</em> ${inline(pp.role)}</div>` : '') +
            (pp.actions && pp.actions.length ? `<div class="pcard-r"><em>Hành động được ghi nhận:</em>${list(pp.actions)}</div>` : '') +
            `<a class="pcard-more" href="${href('person', p.id)}">Xem tiểu sử đầy đủ →</a></div>`;
        });
        h.push(section('Nhân vật lịch sử', `<div class="pcards">${cards.join('')}</div>`));
      }

      /* D. Sự kiện liên quan */
      const g = VNH.relatedGroups(ev);
      const grp = (title, arr) => (arr.length ? `<div class="rel-g"><h4>${esc(title)} <em>${arr.length}</em></h4>${arr.map((o) => eventLink(o)).join('')}</div>` : '');
      const relHTML = grp('Xảy ra trước đó', g.before) + grp('Xảy ra đồng thời', g.concurrent) + grp('Diễn ra tiếp theo', g.after) +
        grp('Liên quan đến các nhân vật trong sự kiện', g.byPerson) + grp('Của chính quyền / thực thể khác cùng thời điểm', g.otherEntity);
      h.push(section('Sự kiện liên quan', relHTML || '<p class="muted">Chưa có liên kết.</p>', 'dv-rel'));

      h.push(sourcesHTML(ev.sources));
      if (missing.length) {
        h.push(`<p class="dv-missing">Các mục chưa có đủ nguồn xác thực nên chưa được trình bày: ${missing.map(esc).join(', ')}.</p>`);
      }
      h.push(D.disclaimer());
      h.push('</article>');
      D.open(h.join(''), 'event', ev.id);
      D.updateStepButtons(ev);
    },

    developmentHTML(dev) {
      if (!dev || !dev.length) return '';
      return `<ol class="dv-steps">${dev
        .map((d) => (typeof d === 'string' ? `<li><div class="st-t">${inline(d)}</div></li>` : `<li>${d.date ? `<div class="st-d">${esc(d.date)}</div>` : ''}<div class="st-t">${inline(d.text)}</div></li>`))
        .join('')}</ol>`;
    },

    updateStepButtons(ev) {
      const list = VNH.App.stepList();
      const i = list.indexOf(ev);
      const prev = document.getElementById('dp-prev');
      const next = document.getElementById('dp-next');
      prev.disabled = i <= 0;
      next.disabled = i < 0 || i >= list.length - 1;
      prev.title = i > 0 ? `Trước: ${list[i - 1].yearLabel} — ${list[i - 1].title}` : '';
      next.title = i >= 0 && i < list.length - 1 ? `Sau: ${list[i + 1].yearLabel} — ${list[i + 1].title}` : '';
    },

    sourceShort(ref) {
      const s = VNH.store.sources[ref];
      if (!s) return ref;
      return `${s.title}${s.author ? ' — ' + s.author : ''}`;
    },

    /* ================= NHÂN VẬT ================= */
    showPerson(p) {
      const h = [];
      h.push('<article class="dv dv-person">');
      h.push(`<div class="dv-kicker"><span class="badge cat">Nhân vật lịch sử</span>${certBadge(p.certainty, p.certaintyNote)}</div>`);
      h.push(`<h2 class="dv-title">${esc(p.name)}</h2>`);
      if (p.altNames && p.altNames.length) h.push(`<div class="dv-alt">Tên khác: ${esc(p.altNames.join('; '))}</div>`);
      const meta = [
        ['Năm sinh – năm mất', esc(p.lifeLabel || U.yearRangeLabel(p.birthYear, p.deathYear))],
        ['Quê quán', p.hometown ? esc(p.hometown) : '<span class="muted">Chưa có tài liệu xác nhận đầy đủ</span>'],
        ['Mức độ xác thực', `${certBadge(p.certainty)}${p.certaintyNote ? `<div class="dv-cnote">${inline(p.certaintyNote)}</div>` : ''}`],
      ];
      if (p.entityIds && p.entityIds.length) meta.push(['Gắn với', p.entityIds.map(entityChip).join(' ')]);
      h.push(`<dl class="dv-meta">${meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`);
      h.push(section('Tiểu sử', rich(p.biography)));
      if (p.career && p.career.length) h.push(section('Quá trình hoạt động', D.developmentHTML(p.career.map((c) => ({ date: c.period, text: c.text })))));
      h.push(section('Chức vụ', list(p.positions)));
      h.push(section('Hành động được sử liệu ghi nhận', list(p.actions)));
      h.push(section('Những quyết định quan trọng', list(p.decisions)));
      if (p.perspectives && p.perspectives.length) {
        h.push(section('Đánh giá & quan điểm khác nhau', p.perspectives.map((x) => `<div class="persp"><div class="persp-h">${esc(x.label)}</div>${rich(x.text)}${x.source ? `<div class="persp-src">Nguồn: ${esc(D.sourceShort(x.source))}</div>` : ''}</div>`).join(''), 'dv-persp'));
      }
      h.push(section('Các sự kiện lịch sử liên quan', p.events.length ? `<div class="rel-g">${p.events.map((ev) => eventLink(ev, (ev.people.find((x) => x.personId === p.id) || {}).role ? '' : '')).join('')}</div>` : '<p class="muted">Chưa có sự kiện liên kết.</p>', 'dv-rel'));
      h.push(sourcesHTML(p.sources));
      h.push(D.disclaimer());
      h.push('</article>');
      D.open(h.join(''), 'person', p.id);
    },

    /* ================= THỰC THỂ ================= */
    showEntity(en) {
      const S = VNH.store;
      const lane = en.lane;
      const type = EN.entityType[en.entityType] || { label: en.entityType, desc: '' };
      const h = [];
      h.push(`<article class="dv dv-entity" style="--c:${lane ? lane.color : '#b08d57'}">`);
      h.push(`<div class="dv-kicker"><span class="badge cat">${esc(type.label)}</span>${certBadge(en.certainty, en.certaintyNote)}</div>`);
      h.push(`<h2 class="dv-title"><i class="dv-swatch"></i>${esc(en.name)}</h2>`);
      if (en.altNames && en.altNames.length) h.push(`<div class="dv-alt">Tên gọi khác: ${esc(en.altNames.join('; '))}</div>`);
      h.push(`<div class="type-box"><b>Phân loại: ${esc(type.label)}.</b> ${esc(type.desc)}${en.statusNote ? `<div class="type-note">${inline(en.statusNote)}</div>` : ''}</div>`);
      const meta = [
        ['Thời gian tồn tại', esc((en.yearLabel || U.yearRangeLabel(en.startYear, en.endYear)) + (en.spanText ? ' ' + en.spanText : ''))],
        ['Lãnh thổ / phạm vi', en.territory ? inline(en.territory) : '<span class="muted">—</span>'],
      ];
      if (en.capital) meta.push(['Trung tâm / kinh đô', inline(en.capital)]);
      if (en.predecessorIds && en.predecessorIds.length) meta.push(['Tiền thân / trước đó', en.predecessorIds.map(entityChip).join(' ')]);
      if (en.successorIds && en.successorIds.length) meta.push(['Kế tục / sau đó', en.successorIds.map(entityChip).join(' ')]);
      h.push(`<dl class="dv-meta">${meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`);
      if (lane) h.push(`<div class="dv-actions"><button class="btn-sm" data-act="solo" data-id="${esc(en.id)}">⊙ Xem riêng thực thể này</button><button class="btn-sm" data-act="goto-entity" data-id="${esc(en.id)}">→ Đi đến trên timeline</button></div>`);
      h.push(section('Mô tả', rich(en.description)));
      const evs = en.events.slice().sort((a, b) => a.t0 - b.t0);
      const relEvs = S.events.filter((e) => e.relatedEntityIds.includes(en.id) && e.primaryEntityId !== en.id);
      h.push(section(`Sự kiện trên đường timeline (${evs.length})`, evs.length ? `<div class="rel-g">${evs.map((e) => eventLink(e)).join('')}</div>` : '<p class="muted">Chưa có sự kiện được nhập cho thực thể này.</p>', 'dv-rel'));
      if (relEvs.length) h.push(section(`Sự kiện của thực thể khác có liên quan (${relEvs.length})`, `<div class="rel-g">${relEvs.map((e) => eventLink(e)).join('')}</div>`, 'dv-rel'));
      const people = new Map();
      [...evs, ...relEvs].forEach((e) => e.people.forEach((pp) => { const p = S.personById.get(pp.personId); if (p) people.set(p.id, p); }));
      S.people.forEach((p) => { if ((p.entityIds || []).includes(en.id)) people.set(p.id, p); });
      if (people.size) h.push(section('Nhân vật liên quan', `<div class="people-chips">${[...people.values()].map((p) => `<a class="p-chip" href="${href('person', p.id)}">${esc(p.name)}</a>`).join('')}</div>`));
      h.push(sourcesHTML(en.sources));
      h.push(D.disclaimer());
      h.push('</article>');
      D.open(h.join(''), 'entity', en.id);
    },

    /* ================= ĐỊA DANH ================= */
    showPlace(name) {
      const S = VNH.store;
      const ids = S.places.get(name) || [];
      const evs = ids.map((id) => S.eventById.get(id)).filter(Boolean).sort((a, b) => a.t0 - b.t0);
      const h = ['<article class="dv">'];
      h.push('<div class="dv-kicker"><span class="badge cat">Địa danh</span></div>');
      h.push(`<h2 class="dv-title">${esc(name)}</h2>`);
      h.push('<p class="dv-hint">Tên địa danh được ghi theo cách gọi trong các bản ghi sự kiện (có thể là tên lịch sử, kèm vị trí hiện nay nếu có).</p>');
      h.push(section(`Sự kiện diễn ra tại đây (${evs.length})`, evs.length ? `<div class="rel-g">${evs.map((e) => eventLink(e)).join('')}</div>` : '<p class="muted">Không có sự kiện.</p>', 'dv-rel'));
      h.push('</article>');
      D.open(h.join(''), 'place', name);
    },

    /* ================= GIỚI THIỆU ================= */
    showAbout() {
      const S = VNH.store;
      const counts = Object.keys(EN.certainty).map((k) => [k, S.events.filter((e) => e.certainty === k).length]);
      const h = ['<article class="dv dv-about">'];
      h.push('<h2 class="dv-title">Lịch sử Việt Nam – Hành trình ngàn năm</h2>');
      h.push('<p class="dv-lead">“Từ buổi đầu dựng nước đến Việt Nam hôm nay – Một hành trình nghìn năm lịch sử.”</p>');
      h.push(section('Cách sử dụng', list([
        'Trục thời gian bắt đầu từ năm hiện tại (bên trái) và đi ngược về quá khứ (sang phải). Lăn chuột (hoặc phím ↑ ↓, PageUp/PageDown) để cuộn lên xuống giữa các đường timeline; giữ Shift + lăn để di chuyển theo thời gian; giữ Ctrl + lăn (hoặc nút +/−) để phóng to/thu nhỏ; có thể kéo thả để di chuyển.',
        'Mỗi đường màu là một thực thể lịch sử (nhà nước, triều đại, chính quyền, tổ chức, phong trào, lực lượng quân sự). Các thực thể cùng tồn tại nằm trên các đường song song, dùng chung một trục năm.',
        'Điểm rỗng (viền màu) là “điểm phản chiếu”: sự kiện của thực thể khác nhưng có liên quan đến đường này; đường nét đứt nối nó với sự kiện gốc.',
        'Đoạn thanh màu là sự kiện kéo dài (chiến dịch, khởi nghĩa…). Điểm lớn là mốc quan trọng.',
        'Bấm vào một sự kiện để xem chi tiết; trong panel có thể đi tiếp sang nhân vật, thực thể và các sự kiện liên quan. Phím ← / → để đi đến sự kiện trước/sau; Esc để đóng; phím / để tìm kiếm.',
        'Tỷ lệ trục thời gian thay đổi theo từng đoạn (đánh dấu ≈ trên trục) để thời kỳ hiện đại nhiều sự kiện có đủ chỗ hiển thị.',
      ])));
      h.push(section('Nguyên tắc dữ liệu', list([
        'Mỗi bản ghi có trường nguồn tham khảo (sources) và mức độ xác thực (certainty).',
        'Phân biệt sử liệu, khảo cổ học và truyền thuyết. Thời kỳ Hồng Bàng – Văn Lang được đánh dấu rõ phần truyền thuyết.',
        'Những vấn đề còn tranh luận được trình bày thành các quan điểm riêng, có ghi nguồn.',
        'Không suy diễn động cơ nhân vật. Mục nào chưa có nguồn đủ tin cậy thì để trống và ghi chú.',
        'Phân biệt nhà nước, triều đại, chính quyền, chính phủ lâm thời, tổ chức chính trị, phong trào và lực lượng quân sự.',
      ])));
      h.push(section('Thống kê dữ liệu hiện có', `<dl class="dv-meta"><dt>Sự kiện</dt><dd>${S.events.length}</dd><dt>Nhân vật</dt><dd>${S.people.length}</dd><dt>Thực thể / đường timeline</dt><dd>${S.entities.length} / ${S.lanes.length}</dd><dt>Nguồn tham khảo</dt><dd>${Object.keys(S.sources).length} <a class="ilink" href="#/sources/all">(xem danh mục)</a></dd>${counts.map(([k, n]) => `<dt>${esc(EN.certainty[k].label)}</dt><dd>${n} sự kiện</dd>`).join('')}</dl>` +
        (S.warnings.length ? `<p class="dv-warn">Kiểm tra dữ liệu phát hiện ${S.warnings.length} cảnh báo (xem Console).</p>` : '<p class="muted">Kiểm tra liên kết dữ liệu: không có liên kết hỏng.</p>')));
      h.push(section('Mức độ xác thực', `<div class="legend">${Object.entries(EN.certainty).map(([k, v]) => `<div>${certBadge(k)} <span>${esc(v.desc)}</span></div>`).join('')}</div>`));
      h.push(D.disclaimer());
      h.push('</article>');
      D.open(h.join(''), 'about', 'about');
    },

    showSources() {
      const S = VNH.store;
      const use = {};
      const count = (arr) => (arr || []).forEach((s) => { if (s.id) use[s.id] = (use[s.id] || 0) + 1; });
      S.events.forEach((e) => count(e.sources));
      S.people.forEach((p) => count(p.sources));
      S.entities.forEach((e) => count(e.sources));
      const entries = Object.entries(S.sources).sort((a, b) => (use[b[0]] || 0) - (use[a[0]] || 0));
      const h = ['<article class="dv">'];
      h.push('<h2 class="dv-title">Danh mục nguồn tham khảo</h2>');
      h.push('<p class="dv-hint">Danh mục các tài liệu được trích dẫn trong dữ liệu. Số trong ngoặc là số bản ghi viện dẫn tài liệu đó.</p>');
      h.push(`<ol class="src-list">${entries.map(([id, s], i) => `<li><span class="src-n">${i + 1}</span><div>${s.kind ? `<span class="src-kind">${esc(s.kind)}</span>` : ''}<b>${esc(s.title)}</b>${s.author ? '. ' + esc(s.author) : ''}${s.publisher ? '. ' + esc(s.publisher) : ''}${s.year ? '. ' + esc(s.year) : ''}. <em>(${use[id] || 0})</em>${s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">Liên kết ↗</a>` : ''}${s.description ? `<div class="src-note">${esc(s.description)}</div>` : ''}</div></li>`).join('')}</ol>`);
      h.push('</article>');
      D.open(h.join(''), 'sources', 'all');
    },

    disclaimer() {
      return '<p class="dv-disclaimer">Nội dung được biên soạn dựa trên các tài liệu đã công bố được liệt kê ở mục nguồn. Trích dẫn chỉ dẫn tới tài liệu gốc để người đọc đối chiếu; khuyến nghị kiểm tra trực tiếp văn bản nguồn khi sử dụng cho nghiên cứu.</p>';
    },
  });
})(window.VNH);
