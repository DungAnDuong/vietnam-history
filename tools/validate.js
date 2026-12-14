#!/usr/bin/env node
/* =====================================================================
 * tools/validate.js — Kiểm tra toàn vẹn dữ liệu (không cần trình duyệt)
 * Chạy:  node tools/validate.js
 * Kiểm tra: id trùng, liên kết hỏng (thực thể, nhân vật, sự kiện, nguồn),
 * thiếu nguồn, certainty không hợp lệ, ngày tháng sai định dạng,
 * sự kiện nằm ngoài thời gian tồn tại của lane, sự kiện chưa được gán giai đoạn.
 * Trả về mã thoát 1 nếu có lỗi.
 * ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
const dataScripts = scripts.filter((s) => s === 'js/history-data.js' || s.startsWith('js/data/'));

const ctx = { console, Date, Math, Map, Set, JSON, Number, String, Array, Object };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
dataScripts.forEach((s) => vm.runInContext(fs.readFileSync(path.join(root, s), 'utf8'), ctx, { filename: s }));

const VNH = ctx.VNH;
const origWarn = console.warn;
console.warn = () => {};
const S = VNH.buildStore();
console.warn = origWarn;

const errors = [...S.warnings];
const notes = [];

/* Kiểm tra bổ sung */
S.events.forEach((ev) => {
  if (!ev.title) errors.push(`${ev.id}: thiếu title`);
  if (!ev.yearLabel) errors.push(`${ev.id}: thiếu yearLabel`);
  if (!ev.period) errors.push(`${ev.id}: không gán được giai đoạn`);
  if (ev.end && ev.t1 < ev.t0) errors.push(`${ev.id}: endDate trước startDate`);
  if (!VNH.ENUMS.category[ev.category]) errors.push(`${ev.id}: category không hợp lệ (${ev.category})`);
  const lane = S.laneByEntity.get(ev.primaryEntityId);
  if (lane && (ev.t0 > lane.t1 + 0.5 || ev.t1 < lane.t0 - 0.5)) {
    notes.push(`${ev.id} (${ev.yearLabel}) nằm ngoài phạm vi lane ${lane.id} (${lane.startYear}–${lane.endYear ?? 'nay'})`);
  }
  ev.sources.forEach((s) => { if (!s.title) errors.push(`${ev.id}: nguồn không có tiêu đề`); });
  (ev.perspectives || []).forEach((p) => { if (p.source && !S.sources[p.source]) errors.push(`${ev.id}: perspective dẫn nguồn "${p.source}" không tồn tại`); });
  const txt = JSON.stringify([ev.background, ev.causes, ev.development, ev.results, ev.significance, ev.summary, ev.impact]);
  [...txt.matchAll(/\[\[(event|person|entity):([^|\]]+)\|/g)].forEach((m) => {
    const map = { event: S.eventById, person: S.personById, entity: S.entityById }[m[1]];
    if (!map.has(m[2])) errors.push(`${ev.id}: liên kết nội tuyến hỏng ${m[1]}:${m[2]}`);
  });
});
S.people.forEach((p) => {
  if (!p.sources.length) errors.push(`Nhân vật ${p.id}: chưa có nguồn`);
  if (!VNH.ENUMS.certainty[p.certainty]) errors.push(`Nhân vật ${p.id}: certainty không hợp lệ`);
  (p.entityIds || []).forEach((id) => { if (!S.entityById.has(id)) errors.push(`Nhân vật ${p.id}: entityId "${id}" không tồn tại`); });
  (p.perspectives || []).forEach((x) => { if (x.source && !S.sources[x.source]) errors.push(`Nhân vật ${p.id}: nguồn "${x.source}" không tồn tại`); });
  if (!p.events.length) notes.push(`Nhân vật ${p.id} chưa gắn với sự kiện nào`);
});
S.entities.forEach((e) => {
  if (!e.sources.length) errors.push(`Thực thể ${e.id}: chưa có nguồn`);
  if (!VNH.ENUMS.entityType[e.entityType]) errors.push(`Thực thể ${e.id}: entityType không hợp lệ`);
  if (!e.lane) errors.push(`Thực thể ${e.id}: chưa có lane`);
});
const usedSources = new Set();
[...S.events, ...S.people, ...S.entities].forEach((r) => r.sources.forEach((s) => s.id && usedSources.add(s.id)));
S.events.forEach((e) => (e.perspectives || []).forEach((p) => p.source && usedSources.add(p.source)));
S.people.forEach((e) => (e.perspectives || []).forEach((p) => p.source && usedSources.add(p.source)));
Object.keys(S.sources).forEach((k) => { if (!usedSources.has(k)) notes.push(`Nguồn "${k}" chưa được bản ghi nào dẫn`); });

/* Thứ tự giai đoạn */
for (let i = 1; i < S.periods.length; i++) {
  if (Math.abs(S.periods[i].t0 - S.periods[i - 1].t1) > 0.01) errors.push(`Giai đoạn ${S.periods[i - 1].id} → ${S.periods[i].id} không liền mạch`);
}

const cert = {};
S.events.forEach((e) => (cert[e.certainty] = (cert[e.certainty] || 0) + 1));
console.log(`Sự kiện: ${S.events.length} · Nhân vật: ${S.people.length} · Thực thể: ${S.entities.length} · Lane: ${S.lanes.length} · Nguồn: ${Object.keys(S.sources).length} · Giai đoạn: ${S.periods.length}`);
console.log('Mức độ xác thực:', JSON.stringify(cert));
const perPeriod = {};
S.events.forEach((e) => (perPeriod[e.periodId] = (perPeriod[e.periodId] || 0) + 1));
console.log('Sự kiện theo giai đoạn:', S.periods.map((p) => `${p.id}=${perPeriod[p.id] || 0}`).join(' '));
if (notes.length) { console.log(`\nGhi chú (${notes.length}):`); notes.forEach((n) => console.log('  · ' + n)); }
if (errors.length) { console.log(`\nLỖI (${errors.length}):`); errors.forEach((e) => console.log('  ✗ ' + e)); process.exit(1); }
console.log('\n✓ Không có lỗi dữ liệu.');
