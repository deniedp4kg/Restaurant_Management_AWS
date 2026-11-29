/* Thu chi (ADMIN): bảng kê dạng phép tính, biểu đồ theo ngày và bảng số liệu. Giờ Việt Nam. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const session = STAuth.requireRole('ADMIN');
  if (!session) return;
  const UI = window.STUI;
  const { h, money, num, setNotice, timeOnly, dateTime, todayVN, shiftDate, dayLabel, errText, busy, empty } = UI;
  const $ = id => document.getElementById(id);
  const SVGNS = 'http://www.w3.org/2000/svg';
  STShell.mount({ page: 'finance', session });

  let latest = 0;
  const compact = n => {
    const a = Math.abs(n);
    if (a >= 1e6) return (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr';
    if (a >= 1e3) return Math.round(n / 1e3).toLocaleString('vi-VN') + 'k';
    return String(n);
  };
  const fmtRange = (a, b) => a === b ? dayLabel(a) + '/' + a.slice(0, 4) : dayLabel(a) + ' – ' + dayLabel(b) + '/' + b.slice(0, 4);

  function ledgerRow(op, label, hint, value, opts = {}) {
    const v = Number(value) || 0;
    return h('div', { class: 'ledger-row' + (opts.result ? ' is-result' : '') }, [
      h('span', { class: 'op', text: op, attrs: { 'aria-hidden': 'true' } }),
      h('span', { class: 'what' }, [label, hint ? h('small', { text: hint }) : null]),
      h('span', { class: 'val' + (v < 0 ? ' neg' : ''), text: money(v) })
    ]);
  }

  function renderStatement(d) {
    const root = $('statement');
    const bills = d.bills || {};
    const main = h('div', { class: 'statement-main' }, [
      h('div', { class: 'lbl', text: 'Tiền đã thu' }),
      h('div', { class: 'big', text: money(d.collected_revenue_vnd) }),
      h('div', { class: 'bills' }, [
        h('div', {}, [h('b', { text: String(bills.paid || 0) }), h('span', { text: 'hóa đơn đã thu' })]),
        h('div', {}, [h('b', { text: String(bills.unpaid || 0) }), h('span', { text: 'chưa thu · ' + money(d.unpaid_bill_value_vnd) })]),
        h('div', {}, [h('b', { text: String(bills.empty || 0) }), h('span', { text: 'bỏ trống' })])
      ])
    ]);
    const ledger = h('div', { class: 'ledger' }, [
      ledgerRow('−', 'Giá vốn món đã bán', 'ước tính theo giá nhập gần nhất', d.material_consumption_cost_vnd),
      ledgerRow('=', 'Lãi gộp ước tính', '', d.estimated_gross_profit_vnd),
      ledgerRow('−', 'Thất thoát nguyên liệu', 'báo hết và kiểm kê thiếu', d.inventory_loss_cost_vnd),
      ledgerRow('=', 'Còn lại sau thất thoát', 'chưa trừ lương, mặt bằng, điện nước', d.estimated_after_loss_vnd, { result: true }),
      h('div', { class: 'ledger-row', attrs: { style: 'margin-top:14px;border-top:1.5px dashed var(--paper-line);padding-top:14px' } }, [
        h('span', { class: 'op', text: '' }),
        h('span', { class: 'what' }, ['Tiền thu trừ tiền chi nhập hàng', h('small', { text: 'chi nhập trong kỳ: ' + money(d.purchase_spend_vnd) })]),
        h('span', { class: 'val' + ((Number(d.cash_difference_vnd) || 0) < 0 ? ' neg' : ''), text: money(d.cash_difference_vnd) })
      ])
    ]);
    root.replaceChildren(main, ledger);
  }

  let lastRows = [];
  let resizeTimer = null;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => renderChart(lastRows), 150); });
  function renderChart(rows) {
    lastRows = rows;
    const box = $('chart-box');
    box.replaceChildren();
    if (!rows.length) { box.append(empty('art-abacus', 'Chưa có số liệu', 'Khoảng thời gian này chưa có hóa đơn hay phiếu nhập nào.')); return; }
    const W = Math.max(box.clientWidth || 640, rows.length * 64), H = 280, L = 56, B = 30, T = 12;
    const max = Math.max(1, ...rows.flatMap(r => [Number(r.collected_revenue_vnd) || 0, Number(r.purchase_spend_vnd) || 0]));
    const niceStep = (() => { const raw = max / 4; const p = Math.pow(10, Math.floor(Math.log10(raw))); const m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; })();
    const top = niceStep * 4;
    const y = v => T + (H - T - B) * (1 - Math.max(0, v) / top);
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'chart'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('role', 'img');
    const total = rows.reduce((s, r) => s + (Number(r.collected_revenue_vnd) || 0), 0);
    svg.setAttribute('aria-label', 'Biểu đồ cột theo ngày: tổng tiền đã thu ' + money(total) + '. Số liệu chi tiết ở bảng bên dưới.');
    const mk = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); (parent || svg).append(n); return n; };
    const grid = mk('g', { class: 'grid' }); const axis = mk('g', { class: 'axis' });
    for (let i = 0; i <= 4; i++) {
      const v = niceStep * i, yy = y(v);
      mk('line', { x1: L, x2: W, y1: yy, y2: yy }, grid);
      const t = mk('text', { x: L - 8, y: yy + 4, 'text-anchor': 'end' }, axis); t.textContent = compact(v);
    }
    const slot = (W - L) / rows.length, bw = Math.min(22, slot * .3);
    const tip = h('div', { class: 'chart-tip', hidden: true });
    rows.forEach((r, i) => {
      const cx = L + slot * i + slot / 2;
      const g = mk('g', { class: 'day' });
      const rev = Number(r.collected_revenue_vnd) || 0, cost = Number(r.purchase_spend_vnd) || 0;
      mk('rect', { class: 'bar-rev', x: cx - bw - 2, y: y(rev), width: bw, height: Math.max(rev > 0 ? 2 : 0, y(0) - y(rev)), rx: 3 }, g);
      mk('rect', { class: 'bar-cost', x: cx + 2, y: y(cost), width: bw, height: Math.max(cost > 0 ? 2 : 0, y(0) - y(cost)), rx: 3 }, g);
      const hit = mk('rect', { class: 'bar-hit', x: cx - slot / 2, y: T, width: slot, height: H - T - B }, g);
      const t = mk('text', { x: cx, y: H - 10, 'text-anchor': 'middle' }, axis); t.textContent = dayLabel(r.date);
      hit.addEventListener('pointerenter', () => {
        tip.replaceChildren(h('strong', { text: dayLabel(r.date) }), h('br'), 'Đã thu: ' + money(rev), h('br'), 'Chi nhập: ' + money(cost));
        tip.hidden = false;
        const bb = svg.getBoundingClientRect(), bx = box.getBoundingClientRect();
        tip.style.left = (cx / W * bb.width + bb.left - bx.left) + 'px';
        tip.style.top = (y(Math.max(rev, cost)) / H * bb.height + bb.top - bx.top) + 'px';
      });
      hit.addEventListener('pointerleave', () => { tip.hidden = true; });
    });
    box.append(h('div', { attrs: { style: 'overflow-x:auto' } }, svg), tip);
  }

  function renderTable(rows) {
    const tbody = $('daily-rows'); tbody.replaceChildren();
    for (const r of rows) tbody.append(h('tr', {}, [
      h('td', { class: 'cell-title', text: dayLabel(r.date) }),
      h('td', { class: 'r', text: money(r.collected_revenue_vnd) }),
      h('td', { class: 'r', text: money(r.purchase_spend_vnd) }),
      h('td', { class: 'r', text: money(r.material_consumption_cost_vnd) }),
      h('td', { class: 'r', text: money(r.inventory_loss_cost_vnd) }),
      h('td', { class: 'r', text: money(r.unpaid_bill_value_vnd) })
    ]));
    if (!rows.length) tbody.append(h('tr', {}, h('td', { attrs: { colspan: 6 }, class: 'muted', text: 'Không có dữ liệu.' })));
  }

  function renderStock(stock) {
    $('stock-section').hidden = !Array.isArray(stock);
    const tbody = $('stock-rows'); tbody.replaceChildren();
    for (const g of stock || []) tbody.append(h('tr', {}, [
      h('td', {}, [h('div', { class: 'cell-title', text: g.name }), h('div', { class: 'cell-sub', text: g.ingredient_id })]),
      h('td', { class: 'r', text: num(g.qty_base) + ' ' + g.unit }),
      h('td', { class: 'r', text: num(g.reserved) + ' ' + g.unit }),
      h('td', { text: g.last_counted_at ? dateTime(g.last_counted_at) : 'Chưa kiểm kê' })
    ]));
  }

  async function load(mode, start, end) {
    const req = ++latest;
    $('from-date').value = start; $('to-date').value = end;
    $('f-lede').textContent = (mode === 'day' ? 'Ngày ' : 'Từ ') + fmtRange(start, end) + ' · giờ Việt Nam';
    const btn = $('range-send'); busy(btn, true);
    $('statement').setAttribute('aria-busy', 'true');
    try {
      let data;
      if (mode === 'day') data = await STAuth.api('/v1/staff/finance/daily/' + start);
      else if (mode === 'week') data = await STAuth.api('/v1/staff/finance/weekly?week_start=' + start);
      else data = await STAuth.api('/v1/staff/finance/summary?from=' + start + '&to=' + end);
      if (req !== latest) return;
      const rows = Array.isArray(data.days) ? data.days : [data];
      renderStatement(data); renderChart(rows); renderTable(rows); renderStock(mode === 'day' ? data.stock : null);
      $('f-status').hidden = true;
      $('f-updated').textContent = 'Cập nhật ' + timeOnly(new Date());
    } catch (e) {
      if (req === latest) setNotice($('f-status'), 'err', 'Không tải được báo cáo', errText(e));
    } finally { if (req === latest) { busy(btn, false); $('statement').removeAttribute('aria-busy'); } }
  }

  function quick(value) {
    const now = todayVN();
    if (value === 'today') load('day', now, now);
    else if (value === 'week') { const n = new Date(now + 'T12:00:00Z').getUTCDay(); const s = shiftDate(now, -((n + 6) % 7)); load('week', s, shiftDate(s, 6)); }
    else load('range', shiftDate(now, -6), now);
  }
  for (const r of document.querySelectorAll('input[name="quick"]')) r.addEventListener('change', () => quick(r.value));
  $('range-form').addEventListener('submit', e => {
    e.preventDefault();
    const from = $('from-date').value, to = $('to-date').value;
    const span = Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000);
    if (!from || !to || !(span >= 0) || span > 30) { setNotice($('f-status'), 'err', 'Khoảng ngày chưa đúng', 'Chọn từ 1 đến 31 ngày, ngày bắt đầu không sau ngày kết thúc.'); return; }
    for (const r of document.querySelectorAll('input[name="quick"]')) r.checked = false;
    load(from === to ? 'day' : 'range', from, to);
  });
  quick('last7');
});
