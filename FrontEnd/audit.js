/* Nhật ký thao tác (ADMIN, chỉ đọc). Phân trang bằng cursor; tối đa 31 ngày mỗi lần lọc. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const session = STAuth.requireRole('ADMIN');
  if (!session) return;
  const UI = window.STUI;
  const { h, setNotice, dateTimeFull, timeOnly, todayVN, shiftDate, dayLabel, errText, busy, empty } = UI;
  const $ = id => document.getElementById(id);
  STShell.mount({ page: 'audit', session });

  const PAGE = 30;
  const LABEL = {
    BILL_OPENED: 'Mở hóa đơn', BILL_CLOSED_PAID: 'Đóng hóa đơn · đã thu', BILL_CLOSED_UNPAID: 'Đóng hóa đơn · chưa thu', BILL_CLOSED_EMPTY: 'Đóng hóa đơn · bỏ trống',
    AUTO_COMPLETED_ON_CLOSE: 'Tự tính món khi đóng', KITCHEN_ITEM_COMPLETED: 'Bếp xong món', KITCHEN_ITEM_REJECTED: 'Bếp từ chối món',
    INGREDIENT_MARKED_OUT: 'Báo hết nguyên liệu', INVENTORY_RECEIPT_CONFIRMED: 'Nhập kho', INVENTORY_RECEIPT_CORRECTED: 'Điều chỉnh phiếu nhập',
    STOCK_COUNT_CONFIRMED: 'Chốt kiểm kê', GUEST_ORDER_PLACED: 'Khách gọi món'
  };
  const ROLE = { ADMIN: 'Chủ quán', RECEPTION: 'Lễ tân', KITCHEN: 'Bếp', INVENTORY: 'Kho', GUEST: 'Khách' };
  const kind = a => /REJECT|OUT|LOSS|UNPAID/.test(a) ? 'act-out' : /CORRECT|COUNT|AUTO|EMPTY/.test(a) ? 'act-warn' : /PAID|COMPLETED|CONFIRMED/.test(a) ? 'act-ok' : '';
  const label = a => LABEL[a] || a || 'Không rõ';

  let cursors = [null]; let page = 0; let next = null; let filters = null; let req = 0;

  function buildFilters() {
    const from = $('from-date').value, to = $('to-date').value;
    const span = (Date.parse(to + 'T12:00:00Z') - Date.parse(from + 'T12:00:00Z')) / 86400000;
    if (!from || !to || !Number.isFinite(span) || span < 0 || span > 30) throw new Error('Chọn từ 1 đến 31 ngày, ngày bắt đầu không sau ngày kết thúc.');
    return { from, to, actor: $('actor-filter').value.trim(), action: $('action-filter').value, resource: $('resource-filter').value.trim(), limit: String(PAGE) };
  }

  function drawSummary(s, total) {
    const top = Array.isArray(s.action_counts) ? s.action_counts.slice(0, 5) : [];
    const max = Math.max(1, ...top.map(x => x.count));
    const topBox = h('div', { class: 'a-top' }, [h('span', { class: 'label', text: 'Hay gặp nhất' })]);
    for (const x of top) topBox.append(h('div', { class: 'a-top-row' }, [h('span', { text: label(x.action) }), h('span', { class: 'bar' }, h('i', { attrs: { style: 'width:' + Math.round(x.count / max * 100) + '%' } })), h('b', { text: String(x.count) })]));
    if (!top.length) topBox.append(h('span', { class: 'small muted', text: 'Chưa có thao tác nào.' }));
    $('a-summary').replaceChildren(
      h('div', { class: 'a-num' }, [h('b', { text: String(s.total_events ?? total ?? 0) }), h('span', { text: 'thao tác' })]),
      h('div', { class: 'a-num' }, [h('b', { text: String(s.unique_actors ?? 0) }), h('span', { text: 'người thực hiện' })]),
      h('div', { class: 'a-num' }, [h('b', { text: String(s.unique_actions ?? 0) }), h('span', { text: 'loại thao tác' })]),
      topBox
    );
    drawDays(Array.isArray(s.by_day) ? s.by_day : []);
  }

  let lastDays = [];
  let resizeTimer = null;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => drawDays(lastDays), 150); });
  function drawDays(days) {
    lastDays = days;
    const box = $('a-chart'); box.replaceChildren();
    if (!days.length) { box.append(empty('art-slip', 'Không có thao tác', 'Khoảng ngày này chưa ghi nhận thao tác nào.')); return; }
    const SVGNS = 'http://www.w3.org/2000/svg';
    const W = Math.max(box.clientWidth || 640, days.length * 46), H = 190, B = 26, T = 18;
    const max = Math.max(1, ...days.map(d => d.count));
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'chart'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Số thao tác mỗi ngày, nhiều nhất ' + max + ' thao tác trong một ngày.');
    const mk = (tag, attrs) => { const n = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); svg.append(n); return n; };
    mk('line', { x1: 0, x2: W, y1: H - B, y2: H - B, stroke: 'var(--paper-line)' });
    const slot = W / days.length, bw = Math.min(26, slot * .55);
    days.forEach((d, i) => {
      const cx = slot * i + slot / 2, hh = (H - B - T) * d.count / max;
      const r = mk('rect', { class: 'bar-rev', x: cx - bw / 2, y: H - B - hh, width: bw, height: Math.max(d.count ? 2 : 0, hh), rx: 3 });
      const title = document.createElementNS(SVGNS, 'title'); title.textContent = dayLabel(d.date) + ': ' + d.count + ' thao tác'; r.append(title);
      if (d.count) { const c = mk('text', { x: cx, y: H - B - hh - 5, 'text-anchor': 'middle', fill: 'var(--ink-soft)', 'font-size': 11 }); c.textContent = d.count; }
      const t = mk('text', { x: cx, y: H - 8, 'text-anchor': 'middle', fill: 'var(--ink-faint)', 'font-size': 11 }); t.textContent = dayLabel(d.date);
    });
    box.append(h('div', { attrs: { style: 'overflow-x:auto' } }, svg));
  }

  function drawTable(items, total, cursor) {
    const tbody = $('a-rows'); tbody.replaceChildren();
    for (const row of items) {
      const view = h('button', { class: 'btn btn-ghost btn-sm', attrs: { type: 'button', 'aria-label': 'Xem chi tiết ' + label(row.action) } }, h('span', { class: 'btn-label', text: 'Xem' }));
      view.addEventListener('click', () => showDetail(row));
      tbody.append(h('tr', {}, [
        h('td', { attrs: { style: 'white-space:nowrap' }, text: dateTimeFull(row.timestamp || row.created_at) }),
        h('td', {}, h('span', { class: 'act ' + kind(row.action), text: label(row.action), attrs: { title: row.action || '' } })),
        h('td', { text: ROLE[row.actor_role] || row.actor_role || '—' }),
        h('td', { class: 'mono', text: row.actor_id || '—' }),
        h('td', { text: [row.resource_type, row.resource_id].filter(Boolean).join(' · ') || row.bill_id || row.table_id || '—' }),
        h('td', { class: 'r' }, view)
      ]));
    }
    if (!items.length) tbody.append(h('tr', {}, h('td', { attrs: { colspan: 6 } }, h('p', { class: 'muted', attrs: { style: 'padding:16px 4px' }, text: 'Không có thao tác khớp bộ lọc.' }))));
    const start = items.length ? page * PAGE + 1 : 0;
    $('a-count').textContent = (total ?? 0).toLocaleString('vi-VN') + ' thao tác khớp bộ lọc · mới nhất trước';
    $('a-page').textContent = 'Đang xem ' + start + '–' + (page * PAGE + items.length) + ' · trang ' + (page + 1);
    $('a-prev').disabled = page === 0;
    $('a-next').disabled = !cursor;
    next = cursor;
  }

  function showDetail(row) {
    $('a-dlg-title').textContent = label(row.action);
    const kv = $('a-dlg-kv'); kv.replaceChildren();
    for (const [k, v] of [['Thời gian', dateTimeFull(row.timestamp || row.created_at)], ['Mã hành động', row.action], ['Vai trò', ROLE[row.actor_role] || row.actor_role], ['Nhân viên', row.actor_id], ['Đối tượng', [row.resource_type, row.resource_id].filter(Boolean).join(' · ')], ['Mã nhật ký', row.audit_id]]) {
      if (!v) continue;
      kv.append(h('dt', { text: k }), h('dd', { text: v }));
    }
    $('a-dlg-json').textContent = JSON.stringify(row, null, 2);
    $('a-dlg').showModal();
  }
  $('a-dlg-x').addEventListener('click', () => $('a-dlg').close());
  $('a-dlg-close').addEventListener('click', () => $('a-dlg').close());

  async function loadPage(i) {
    if (i < 0 || i >= cursors.length) return;
    const my = ++req; page = i;
    busy($('a-search'), true);
    try {
      const params = new URLSearchParams(filters);
      if (cursors[i]) params.set('cursor', cursors[i]);
      const data = await STAuth.api('/v1/staff/audit-logs?' + params.toString());
      if (my !== req) return;
      drawSummary(data.summary || {}, data.total);
      drawTable(Array.isArray(data.items) ? data.items : [], data.total, data.next_cursor);
      $('a-status').hidden = true;
      $('a-lede').textContent = 'Từ ' + dayLabel(filters.from) + ' đến ' + dayLabel(filters.to) + ' · giờ Việt Nam';
      $('a-updated').textContent = 'Đọc lúc ' + timeOnly(data.read_at || new Date());
    } catch (e) {
      if (my === req) setNotice($('a-status'), 'err', 'Không tải được nhật ký', errText(e));
    } finally { if (my === req) busy($('a-search'), false); }
  }
  function search() {
    try { filters = buildFilters(); } catch (e) { setNotice($('a-status'), 'err', 'Khoảng ngày chưa đúng', e.message); return; }
    cursors = [null]; page = 0; next = null; loadPage(0);
  }
  $('a-form').addEventListener('submit', e => { e.preventDefault(); search(); });
  $('a-reset').addEventListener('click', () => {
    const now = todayVN(); $('to-date').value = now; $('from-date').value = shiftDate(now, -6);
    $('actor-filter').value = ''; $('action-filter').value = ''; $('resource-filter').value = ''; search();
  });
  $('a-prev').addEventListener('click', () => loadPage(page - 1));
  $('a-next').addEventListener('click', () => { if (!next) return; cursors[page + 1] = next; loadPage(page + 1); });
  const now = todayVN(); $('to-date').value = now; $('from-date').value = shiftDate(now, -6);
  search();
});
