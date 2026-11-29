/* Kho: tồn kho, phiếu nhập nhiều dòng, điều chỉnh phiếu mới nhất, kiểm kê cuối ngày (xem trước rồi xác nhận). */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const session = STAuth.requireRole('INVENTORY');
  if (!session) return;
  const UI = window.STUI;
  const { h, icon, money, num, toast, setNotice, notice, empty, timeOnly, dateTime, errText, busy, uuid } = UI;
  const $ = id => document.getElementById(id);
  STShell.mount({ page: 'inventory', session });
  const tabs = UI.tabs($('inv-tabs'));

  let inventory = [];
  let ingCursor = null;
  let receipts = [];
  let recCursor = null;
  let latestReceiptId = null;
  let stockFilter = 'all';

  const STATE = { OK: ['Đủ dùng', 'ok'], LOW: ['Sắp hết', 'warn'], OUT_OF_STOCK: ['Đã hết', 'out'] };
  const nameOf = idv => (inventory.find(x => x.ingredient_id === idv) || {}).name || idv;
  const validQty = (v, min, max) => Number.isFinite(v) && v >= min && v <= max && Math.abs(Math.round(v * 1000) - v * 1000) < 1e-7;

  /* ---------- Tồn kho ---------- */
  function renderStock() {
    const tbody = $('stock-rows');
    tbody.replaceChildren();
    const q = $('stock-search').value.trim().toLowerCase();
    const data = [...inventory].sort((a, b) => a.name.localeCompare(b.name, 'vi'))
      .filter(x => stockFilter === 'all' || x.stock_status === stockFilter)
      .filter(x => !q || x.name.toLowerCase().includes(q) || x.ingredient_id.toLowerCase().includes(q));
    for (const g of data) {
      const [label, kind] = STATE[g.stock_status] || [g.stock_status || 'Chưa rõ', ''];
      const stateCell = h('td', {}, [h('span', { class: 'tag' + (kind ? ' tag-' + kind : ''), text: label })]);
      if (g.stockout_cascade_state === 'PENDING') stateCell.append(h('div', { class: 'cell-sub', text: 'Đang xử lý báo hết' }));
      const add = h('button', { class: 'btn btn-ghost btn-sm', attrs: { type: 'button', 'aria-label': 'Nhập thêm ' + g.name } }, [icon('i-plus', 'icon icon-sm'), h('span', { class: 'btn-label', text: 'Nhập' })]);
      add.disabled = g.stockout_cascade_state === 'PENDING';
      add.addEventListener('click', () => { tabs.select('nhap-hang'); prefillLine(g.ingredient_id); });
      tbody.append(h('tr', {}, [
        h('td', {}, [h('div', { class: 'cell-title', text: g.name }), h('div', { class: 'cell-sub', text: g.ingredient_id })]),
        stateCell,
        h('td', { class: 'r', text: num(g.stock_book) + ' ' + g.base_unit }),
        h('td', { class: 'r', text: num(g.reserved) + ' ' + g.base_unit }),
        h('td', { class: 'r cell-title', text: num(g.available) + ' ' + g.base_unit }),
        h('td', { class: 'r', text: money(g.last_unit_cost_vnd) + '/' + g.base_unit }),
        h('td', { class: 'r' }, add)
      ]));
    }
    if (!data.length) {
      const td = h('td', { attrs: { colspan: 7 } }, inventory.length ? h('p', { class: 'muted', attrs: { style: 'padding:18px 4px' }, text: 'Không có nguyên liệu khớp bộ lọc.' }) : empty('art-sack', 'Kho chưa có nguyên liệu', 'Thêm nguyên liệu vào hệ thống trước khi nhập hàng.'));
      tbody.append(h('tr', {}, td));
    }
    const low = inventory.filter(x => x.stock_status === 'LOW').length;
    const out = inventory.filter(x => x.stock_status === 'OUT_OF_STOCK').length;
    $('inv-lede').textContent = inventory.length + ' nguyên liệu' + (low ? ' · ' + low + ' sắp hết' : '') + (out ? ' · ' + out + ' đã hết' : '');
  }
  $('stock-search').addEventListener('input', renderStock);
  for (const chip of document.querySelectorAll('[data-stock]')) chip.addEventListener('click', () => {
    stockFilter = chip.dataset.stock;
    for (const c of document.querySelectorAll('[data-stock]')) c.setAttribute('aria-pressed', String(c === chip));
    renderStock();
  });

  async function loadIngredients(append) {
    try {
      const path = '/v1/staff/ingredients?limit=100' + (append && ingCursor ? '&cursor=' + encodeURIComponent(ingCursor) : '');
      const r = await STAuth.api(path);
      if (!append) inventory = [];
      for (const g of Array.isArray(r.items) ? r.items : []) {
        const i = inventory.findIndex(x => x.ingredient_id === g.ingredient_id);
        if (i >= 0) inventory[i] = g; else inventory.push(g);
      }
      ingCursor = r.next_cursor || null;
      $('stock-more').hidden = !ingCursor;
      renderStock();
      refreshLineOptions();
      $('inv-status').hidden = true;
    } catch (e) { setNotice($('inv-status'), 'err', 'Không tải được nguyên liệu', errText(e)); }
  }
  $('stock-more').addEventListener('click', () => loadIngredients(true));

  /* ---------- Nhập hàng ---------- */
  let lines = [];
  let receiptKey = null;    // giữ nguyên khi gửi lại cùng một phiếu
  let receiving = false;

  function lineTotal(l) { const q = Number(l.qty.value), p = Number(l.price.value); return Number.isFinite(q) && q > 0 && Number.isSafeInteger(p) && p >= 0 ? Math.round(q * p) : 0; }
  function recalc() {
    receiptKey = null;
    let total = 0;
    for (const l of lines) { const t = lineTotal(l); total += t; l.total.textContent = t ? money(t) : '—'; const g = inventory.find(x => x.ingredient_id === l.select.value); l.unit.textContent = g ? g.base_unit : ''; }
    $('grand-total').textContent = money(total);
    const pending = lines.filter(l => inventory.some(g => g.ingredient_id === l.select.value && g.stockout_cascade_state === 'PENDING'));
    if (pending.length) setNotice($('receive-warn'), 'warn', 'Có nguyên liệu đang được báo hết', 'Bếp vừa báo hết ' + pending.map(l => nameOf(l.select.value)).join(', ') + '. Đợi vài phút rồi mới nhập lại được.');
    else $('receive-warn').hidden = true;
  }
  function refreshLineOptions() {
    for (const l of lines) {
      const keep = l.select.value;
      l.select.replaceChildren(h('option', { attrs: { value: '' }, text: 'Chọn nguyên liệu' }));
      for (const g of [...inventory].sort((a, b) => a.name.localeCompare(b.name, 'vi'))) {
        const o = h('option', { attrs: { value: g.ingredient_id }, text: g.name + ' (' + g.base_unit + ')' });
        if (g.stockout_cascade_state === 'PENDING') o.disabled = true;
        l.select.append(o);
      }
      if (inventory.some(g => g.ingredient_id === keep)) l.select.value = keep;
    }
    recalc();
  }
  function addLine(preset) {
    if (lines.length >= 10 || receiving) return null;
    const n = uuid();
    const select = h('select', { class: 'select', attrs: { id: 'ing-' + n, required: true } });
    const qty = h('input', { class: 'input', attrs: { id: 'qty-' + n, type: 'number', step: '0.001', min: '0.001', max: '100000', inputmode: 'decimal', placeholder: '0' } });
    const unit = h('span', { class: 'unit' });
    const price = h('input', { class: 'input', attrs: { id: 'price-' + n, type: 'number', step: '1000', min: '0', max: '1000000000', inputmode: 'numeric', placeholder: '0' } });
    const total = h('div', { class: 'line-total', text: '—' });
    const remove = h('button', { class: 'btn btn-ghost btn-icon', attrs: { type: 'button', 'aria-label': 'Xóa dòng này' } }, icon('i-trash'));
    const node = h('div', { class: 'receipt-line' }, [
      h('label', { class: 'field' }, [h('span', { text: 'Nguyên liệu' }), select]),
      h('label', { class: 'field' }, [h('span', { text: 'Số lượng' }), h('div', { class: 'input-unit' }, [qty, unit])]),
      h('label', { class: 'field' }, [h('span', { text: 'Đơn giá (₫)' }), price]),
      total, remove
    ]);
    const line = { node, select, qty, price, unit, total };
    lines.push(line);
    select.addEventListener('change', () => {
      const g = inventory.find(x => x.ingredient_id === select.value);
      if (g && !price.value && g.last_unit_cost_vnd) price.value = String(g.last_unit_cost_vnd);
      recalc();
    });
    qty.addEventListener('input', recalc);
    price.addEventListener('input', recalc);
    remove.addEventListener('click', () => { if (receiving) return; lines = lines.filter(x => x !== line); node.remove(); if (!lines.length) addLine(); recalc(); });
    $('receipt-lines').append(node);
    refreshLineOptions();
    if (preset) { select.value = preset; select.dispatchEvent(new Event('change')); }
    $('add-line').disabled = lines.length >= 10;
    return line;
  }
  function prefillLine(idv) {
    let l = lines.find(x => !x.select.value);
    if (!l) l = addLine();
    if (!l) return;
    l.select.value = idv; l.select.dispatchEvent(new Event('change'));
    l.qty.focus();
  }
  $('add-line').addEventListener('click', () => { const l = addLine(); if (l) l.select.focus(); });
  $('supplier').addEventListener('input', () => { receiptKey = null; });
  $('receipt-note').addEventListener('input', () => { receiptKey = null; });

  $('receipt-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (receiving) return;
    const supplier_name = $('supplier').value.trim();
    const note = $('receipt-note').value.trim();
    const items = []; const used = new Set();
    for (const l of lines) {
      const g = inventory.find(x => x.ingredient_id === l.select.value);
      const q = Number(l.qty.value), p = Number(l.price.value);
      if (!g) { setNotice($('receive-msg'), 'err', 'Còn dòng chưa chọn nguyên liệu', 'Chọn nguyên liệu hoặc xóa dòng trống.'); l.select.focus(); return; }
      if (used.has(g.ingredient_id)) { setNotice($('receive-msg'), 'err', 'Nguyên liệu bị trùng', g.name + ' xuất hiện ở hai dòng. Gộp lại thành một dòng.'); l.select.focus(); return; }
      if (g.stockout_cascade_state === 'PENDING') { setNotice($('receive-msg'), 'warn', 'Chưa nhập được ' + g.name, 'Bếp đang xử lý báo hết nguyên liệu này.'); return; }
      if (!l.qty.value.trim() || !validQty(q, 0.001, 100000)) { setNotice($('receive-msg'), 'err', 'Số lượng chưa đúng', 'Số lượng ' + g.name + ' phải lớn hơn 0, tối đa 3 chữ số sau dấu phẩy.'); l.qty.focus(); return; }
      if (!l.price.value.trim() || !Number.isSafeInteger(p) || p < 0 || p > 1e9) { setNotice($('receive-msg'), 'err', 'Đơn giá chưa đúng', 'Đơn giá ' + g.name + ' phải là số tiền nguyên, tính bằng đồng.'); l.price.focus(); return; }
      used.add(g.ingredient_id);
      items.push({ ingredient_id: g.ingredient_id, unit: g.base_unit, qty: q, unit_price_vnd: p });
    }
    if (!supplier_name) { setNotice($('receive-msg'), 'err', 'Thiếu nhà cung cấp', 'Ghi tên nơi bán để đối chiếu sau.'); $('supplier').focus(); return; }
    if (!items.length) return;
    $('receive-msg').hidden = true;
    const total = items.reduce((s, x) => s + Math.round(x.qty * x.unit_price_vnd), 0);
    const list = h('dl', { class: 'kv' });
    for (const x of items) list.append(h('dt', { text: nameOf(x.ingredient_id) + ' · ' + num(x.qty) + ' ' + x.unit }), h('dd', { text: money(Math.round(x.qty * x.unit_price_vnd)) }));
    list.append(h('dt', { text: 'Tổng cộng' }), h('dd', { text: money(total) }));
    const ok = await UI.confirm({ title: 'Nhập kho từ ' + supplier_name + '?', body: h('div', {}, [h('p', { text: 'Tồn kho và sổ chi sẽ được cộng ngay. Sai sót chỉ sửa được bằng phiếu điều chỉnh.' }), list]), confirm: 'Nhập kho' });
    if (!ok) return;
    if (!receiptKey) receiptKey = 'INV-' + uuid();
    receiving = true;
    const send = $('receipt-send'); busy(send, true);
    try {
      const r = await STAuth.api('/v1/staff/inventory/receipts', { method: 'POST', headers: { 'Idempotency-Key': receiptKey }, body: JSON.stringify({ supplier_name, note, items }) });
      receiptKey = null;
      $('receipt-form').reset();
      $('receipt-lines').replaceChildren(); lines = [];
      receiving = false;
      addLine();
      setNotice($('receive-msg'), 'ok', 'Đã nhập kho phiếu ' + r.receipt_id, 'Tổng tiền ' + money(r.total_purchase_vnd) + '. Tồn kho đã được cộng.');
      toast('Đã nhập kho ' + money(r.total_purchase_vnd) + '.', 'ok');
      await Promise.all([loadIngredients(false), loadReceipts(false)]);
    } catch (err) {
      setNotice($('receive-msg'), 'err', 'Chưa nhập kho được', errText(err) + ' Nếu mất mạng, bấm Nhập kho lần nữa và giữ nguyên nội dung, phiếu sẽ không bị ghi hai lần.');
    } finally { receiving = false; busy(send, false); }
  });

  /* ---------- Phiếu nhập ---------- */
  function renderReceipts() {
    const root = $('receipt-list');
    root.replaceChildren();
    const sorted = [...receipts].sort((a, b) => String(b.confirmed_at).localeCompare(String(a.confirmed_at)));
    for (const r of sorted) {
      const isLatest = latestReceiptId && r.receipt_id === latestReceiptId;
      const head = h('div', { class: 'receipt-card-head' }, [
        h('span', { class: 'supplier', text: r.supplier_name }),
        isLatest ? h('span', { class: 'tag tag-clay', text: 'Mới nhất' }) : null,
        r.is_corrected ? h('span', { class: 'tag tag-warn', text: 'Đã điều chỉnh ' + r.correction_count + ' lần' }) : null,
        h('span', { class: 'amount', text: money(r.total_purchase_vnd) })
      ]);
      const meta = h('p', { class: 'small muted', text: r.receipt_id + ' · ' + dateTime(r.confirmed_at) + (r.note ? ' · ' + r.note : '') + (r.is_corrected ? ' · ban đầu ' + money(r.original_total_purchase_vnd) : '') });
      const chips = h('div', { class: 'receipt-items' });
      for (const x of r.items || []) {
        const changed = x.original_qty !== undefined && Number(x.original_qty) !== Number(x.qty);
        chips.append(h('span', { text: nameOf(x.ingredient_id) + ' ' + num(x.qty) + ' ' + x.unit + (changed ? ' (ban đầu ' + num(x.original_qty) + ')' : '') }));
      }
      const card = h('article', { class: 'receipt-card' }, [head, meta, chips]);
      if (isLatest) {
        const fix = h('button', { class: 'btn btn-quiet btn-sm', attrs: { type: 'button', style: 'justify-self:start;margin-top:6px' } }, [icon('i-note', 'icon icon-sm'), h('span', { class: 'btn-label', text: 'Điều chỉnh phiếu này' })]);
        fix.addEventListener('click', () => openCorrection(r));
        card.append(fix);
      }
      root.append(card);
    }
    if (!sorted.length) root.append(empty('art-sack', 'Chưa có phiếu nhập', 'Phiếu đầu tiên sẽ hiện ở đây sau khi bạn nhập hàng.'));
  }
  async function loadReceipts(append) {
    try {
      const r = await STAuth.api('/v1/staff/inventory/receipts?limit=30' + (append && recCursor ? '&cursor=' + encodeURIComponent(recCursor) : ''));
      latestReceiptId = r.latest_receipt_id || null;
      if (!append) receipts = [];
      for (const x of r.items || []) { const i = receipts.findIndex(y => y.receipt_id === x.receipt_id); if (i >= 0) receipts[i] = x; else receipts.push(x); }
      recCursor = r.next_cursor || null;
      $('receipts-more').hidden = !recCursor;
      if (corr.receipt && corr.receipt.receipt_id !== latestReceiptId && $('corr-dlg').open) {
        $('corr-dlg').close();
        toast('Vừa có phiếu nhập mới nên phiếu cũ không điều chỉnh được nữa.', 'warn', 6000);
      }
      renderReceipts();
    } catch (e) { setNotice($('inv-status'), 'err', 'Không tải được phiếu nhập', errText(e)); }
  }
  $('receipts-more').addEventListener('click', () => loadReceipts(true));

  /* ----- Điều chỉnh phiếu mới nhất ----- */
  const corr = { receipt: null, rows: [], key: null, busy: false };
  const corrDlg = $('corr-dlg');
  for (const b of corrDlg.querySelectorAll('[data-close]')) b.addEventListener('click', () => corrDlg.close());
  function openCorrection(r) {
    if (!latestReceiptId || r.receipt_id !== latestReceiptId) { toast('Chỉ điều chỉnh được phiếu nhập mới nhất.', 'warn'); return; }
    corr.receipt = r; corr.key = null; corr.rows = [];
    $('corr-title').textContent = 'Điều chỉnh phiếu ' + r.receipt_id;
    $('corr-context').textContent = r.supplier_name + ' · tổng hiện tại ' + money(r.total_purchase_vnd) + '. Phiếu gốc được giữ nguyên; điều chỉnh ghi thêm một dòng chênh lệch. Số âm nghĩa là giảm.';
    $('corr-reason').value = '';
    $('corr-err').hidden = true;
    const root = $('corr-lines'); root.replaceChildren();
    for (const line of r.items || []) {
      const qty = h('input', { class: 'input', attrs: { type: 'number', step: '0.001', min: '-100000', max: '100000', inputmode: 'decimal', value: '0' } });
      const amount = h('input', { class: 'input', attrs: { type: 'number', step: '1000', min: '-1000000000', max: '1000000000', inputmode: 'numeric', value: '0' } });
      const row = { line, qty, amount, custom: false };
      qty.addEventListener('input', () => { corr.key = null; if (!row.custom && qty.value.trim() && Number.isFinite(Number(qty.value))) amount.value = String(Math.round(Number(qty.value) * Number(line.unit_price_vnd))); });
      amount.addEventListener('input', () => { row.custom = true; corr.key = null; });
      root.append(h('div', { class: 'corr-line' }, [
        h('div', {}, [h('strong', { text: nameOf(line.ingredient_id) }), h('p', { class: 'small muted', text: 'Đang ghi ' + num(line.qty) + ' ' + line.unit + ' · ' + money(line.line_total_vnd) })]),
        h('label', { class: 'field' }, [h('span', { text: 'Chênh số lượng (' + line.unit + ')' }), qty]),
        h('label', { class: 'field' }, [h('span', { text: 'Chênh tiền (₫)' }), amount])
      ]));
      corr.rows.push(row);
    }
    loadCorrections(r.receipt_id);
    corrDlg.showModal();
  }
  $('corr-reason').addEventListener('input', () => { corr.key = null; });
  async function loadCorrections(receiptId) {
    const root = $('corr-history');
    root.replaceChildren(h('p', { class: 'small muted', text: 'Đang tải lịch sử điều chỉnh…' }));
    try {
      const out = await STAuth.api('/v1/staff/inventory/receipts/' + encodeURIComponent(receiptId) + '/corrections?limit=30');
      if (!corr.receipt || corr.receipt.receipt_id !== receiptId) return;
      root.replaceChildren(h('h3', { text: 'Lịch sử điều chỉnh' }), h('p', { class: 'small muted', attrs: { style: 'margin:6px 0' }, text: 'Ban đầu ' + money(out.original_total_vnd) + ' · hiện tại ' + money(out.corrected_total_vnd) }));
      if (!out.items || !out.items.length) { root.append(h('p', { class: 'small muted', text: 'Phiếu này chưa được điều chỉnh lần nào.' })); return; }
      for (const c of out.items) root.append(h('div', { class: 'history-item' }, [h('span', { text: c.reason }), h('span', { class: 'small muted', text: dateTime(c.created_at) + ' · ' + (c.amount_delta_vnd > 0 ? '+' : '') + money(c.amount_delta_vnd) })]));
    } catch (e) { root.replaceChildren(h('p', { class: 'small muted', text: 'Chưa tải được lịch sử: ' + errText(e) })); }
  }
  $('corr-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!corr.receipt || corr.busy) return;
    if (corr.receipt.receipt_id !== latestReceiptId) { setNotice($('corr-err'), 'err', 'Phiếu không còn là mới nhất', 'Tải lại danh sách phiếu rồi thử lại.'); return; }
    const reason = $('corr-reason').value.trim();
    if (reason.length < 5) { setNotice($('corr-err'), 'err', 'Cần ghi lý do', 'Viết rõ vì sao điều chỉnh, ít nhất 5 ký tự.'); $('corr-reason').focus(); return; }
    const items = [];
    for (const row of corr.rows) {
      const q = Number(row.qty.value), v = Number(row.amount.value);
      if (!row.qty.value.trim() || !row.amount.value.trim() || !validQty(q, -100000, 100000) || !Number.isSafeInteger(v) || Math.abs(v) > 1e9) {
        setNotice($('corr-err'), 'err', 'Giá trị chưa đúng', 'Số lượng tối đa 3 chữ số thập phân; tiền là số nguyên đồng.'); row.qty.focus(); return;
      }
      if (q !== 0 || v !== 0) items.push({ ingredient_id: row.line.ingredient_id, quantity_delta_base: q, purchase_amount_delta_vnd: v });
    }
    if (!items.length) { setNotice($('corr-err'), 'warn', 'Chưa có gì để điều chỉnh', 'Nhập chênh lệch cho ít nhất một dòng.'); return; }
    const total = items.reduce((s, x) => s + x.purchase_amount_delta_vnd, 0);
    const ok = await UI.confirm({ title: 'Lưu điều chỉnh?', body: items.length + ' dòng thay đổi, chênh lệch tiền ' + (total > 0 ? '+' : '') + money(total) + '. Tồn kho và sổ chi sẽ được cập nhật theo.', confirm: 'Lưu điều chỉnh' });
    if (!ok) return;
    if (!corr.key) corr.key = 'COR-' + uuid();
    corr.busy = true; busy($('corr-send'), true);
    const receiptId = corr.receipt.receipt_id;
    try {
      const r = await STAuth.api('/v1/staff/inventory/receipts/' + encodeURIComponent(receiptId) + '/corrections', { method: 'POST', headers: { 'Idempotency-Key': corr.key }, body: JSON.stringify({ reason, items }) });
      corr.key = null;
      corrDlg.close();
      toast('Đã điều chỉnh phiếu ' + r.receipt_id + ': ' + (r.amount_delta_vnd > 0 ? '+' : '') + money(r.amount_delta_vnd) + '.', 'ok', 5000);
      await Promise.all([loadIngredients(false), loadReceipts(false)]);
    } catch (err) {
      setNotice($('corr-err'), 'err', 'Chưa lưu được điều chỉnh', errText(err));
      await loadReceipts(false);
    } finally { corr.busy = false; busy($('corr-send'), false); }
  });
  corrDlg.addEventListener('close', () => { corr.receipt = null; });

  /* ---------- Kiểm kê ---------- */
  const count = { rows: [], preview: null, body: null, key: null, saving: false };
  function stalePreview() { count.preview = null; count.body = null; count.key = null; $('count-result').hidden = true; updateProgress(); }
  function updateProgress() {
    const filled = count.rows.filter(r => r.input.value.trim() !== '').length;
    $('count-progress').textContent = count.rows.length ? 'Đã đếm ' + filled + '/' + count.rows.length + ' nguyên liệu' : '';
  }
  async function loadCount() {
    busy($('count-refresh'), true);
    stalePreview();
    try {
      let cursor = null; const all = [];
      do {
        const r = await STAuth.api('/v1/staff/ingredients?limit=100' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
        all.push(...(r.items || []));
        cursor = r.next_cursor || null;
        if (all.length > 40) throw new Error('Kho có hơn 40 nguyên liệu, một lần kiểm kê chưa chứa hết.');
      } while (cursor);
      const tbody = $('count-rows'); tbody.replaceChildren(); count.rows = [];
      for (const g of all.sort((a, b) => a.name.localeCompare(b.name, 'vi'))) {
        const input = h('input', { class: 'input count-input', attrs: { type: 'number', min: '0', max: '1000000', step: '0.001', inputmode: 'decimal', placeholder: 'Số đếm được', 'aria-label': 'Số ' + g.name + ' đếm được, đơn vị ' + g.base_unit } });
        input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); stalePreview(); });
        tbody.append(h('tr', {}, [
          h('td', {}, [h('div', { class: 'cell-title', text: g.name }), h('div', { class: 'cell-sub', text: g.ingredient_id })]),
          h('td', { class: 'r', text: num(g.stock_book) + ' ' + g.base_unit }),
          h('td', {}, h('div', { class: 'input-unit', attrs: { style: 'max-width:190px' } }, [input, h('span', { class: 'unit', text: g.base_unit })]))
        ]));
        count.rows.push({ g, input });
      }
      $('count-preview').disabled = !count.rows.length;
      $('count-status').hidden = true;
      updateProgress();
    } catch (e) {
      setNotice($('count-status'), 'err', 'Chưa chuẩn bị được bảng kiểm kê', errText(e));
      count.rows = []; $('count-preview').disabled = true;
    } finally { busy($('count-refresh'), false); }
  }
  $('count-refresh').addEventListener('click', loadCount);
  $('count-note').addEventListener('input', stalePreview);

  $('count-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (count.saving) return;
    stalePreview();
    const items = [];
    for (const r of count.rows) {
      const v = Number(r.input.value);
      if (r.input.value.trim() === '' || !validQty(v, 0, 1000000)) {
        r.input.setAttribute('aria-invalid', 'true'); r.input.focus();
        setNotice($('count-status'), 'err', 'Còn ' + r.g.name + ' chưa đếm', 'Nhập số đếm được cho mọi nguyên liệu, kể cả khi bằng 0.');
        return;
      }
      items.push({ ingredient_id: r.g.ingredient_id, actual_qty_base: v });
    }
    if (!items.length) return;
    $('count-status').hidden = true;
    count.body = { counted_at: new Date().toISOString(), note: $('count-note').value.trim(), items };
    const btn = $('count-preview'); busy(btn, true);
    try {
      const p = await STAuth.api('/v1/staff/inventory/counts/preview', { method: 'POST', body: JSON.stringify(count.body) });
      count.preview = p; count.body.snapshot_hash = p.snapshot_hash; count.key = null;
      renderPreview(p);
    } catch (err) {
      count.body = null;
      setNotice($('count-status'), 'err', 'Chưa xem được chênh lệch', errText(err));
    } finally { busy(btn, false); }
  });

  function renderPreview(p) {
    const root = $('count-result'); root.hidden = false; root.replaceChildren();
    root.append(h('h3', { text: 'Chênh lệch so với sổ' }));
    const tbody = h('tbody');
    for (const r of p.items || []) {
      const d = Number(r.difference_qty_base) || 0;
      tbody.append(h('tr', {}, [
        h('td', { text: r.name }),
        h('td', { class: 'r', text: num(r.book_qty) + ' ' + r.unit }),
        h('td', { class: 'r', text: num(r.actual_qty_base) + ' ' + r.unit }),
        h('td', { class: 'r ' + (d < 0 ? 'diff-neg' : d > 0 ? 'diff-pos' : ''), text: (d > 0 ? '+' : '') + num(d) + ' ' + r.unit }),
        h('td', { class: 'r', text: r.loss_value_estimated_vnd ? money(r.loss_value_estimated_vnd) : '—' })
      ]));
    }
    root.append(h('div', { class: 'table-wrap', attrs: { style: 'margin-top:10px' } }, h('table', { class: 'table' }, [
      h('thead', {}, h('tr', {}, [h('th', { text: 'Nguyên liệu' }), h('th', { class: 'r', text: 'Sổ' }), h('th', { class: 'r', text: 'Đếm được' }), h('th', { class: 'r', text: 'Chênh' }), h('th', { class: 'r', text: 'Thiếu ước tính' })])),
      tbody
    ])));
    root.append(h('dl', { class: 'kv' }, [
      h('dt', { text: 'Thất thoát ước tính' }), h('dd', { class: 'diff-neg', text: money(p.loss_value_estimated_vnd) }),
      h('dt', { text: 'Dư ước tính (không tính là doanh thu)' }), h('dd', { class: 'diff-pos', text: money(p.surplus_value_estimated_vnd) })
    ]));
    const ready = p.count_ready ?? p.restaurant_ready;
    if (ready) {
      const confirmBtn = h('button', { class: 'btn btn-lg btn-block', attrs: { type: 'button', style: 'margin-top:18px' } }, [icon('i-check'), h('span', { class: 'btn-label', text: 'Xác nhận kiểm kê' })]);
      confirmBtn.addEventListener('click', () => confirmCount(confirmBtn));
      root.append(confirmBtn);
    } else {
      root.append(h('div', { attrs: { style: 'margin-top:16px' } }, notice('warn', 'Chưa xác nhận được', ((p.blockers || []).join('. ') || 'Còn việc chưa xong') + '. Đóng hết hóa đơn và xử lý xong món chờ rồi xem lại.')));
    }
  }

  async function confirmCount(btn) {
    const p = count.preview;
    if (!p || !count.body || count.saving || !(p.count_ready ?? p.restaurant_ready)) return;
    const ok = await UI.confirm({ title: 'Xác nhận kiểm kê ' + count.body.items.length + ' nguyên liệu?', body: h('dl', { class: 'kv' }, [h('dt', { text: 'Thất thoát ước tính' }), h('dd', { text: money(p.loss_value_estimated_vnd) }), h('dt', { text: 'Dư ước tính' }), h('dd', { text: money(p.surplus_value_estimated_vnd) })]), confirm: 'Xác nhận kiểm kê' });
    if (!ok) return;
    if (!count.key) count.key = 'COUNT-' + uuid();
    count.saving = true; busy(btn, true);
    try {
      const r = await STAuth.api('/v1/staff/inventory/counts', { method: 'POST', headers: { 'Idempotency-Key': count.key }, body: JSON.stringify(count.body) });
      toast('Đã chốt kiểm kê ' + r.count_id + '. Thiếu ước tính ' + money(r.loss_value_estimated_vnd) + '.', 'ok', 5500);
      count.key = null; count.body = null; count.preview = null;
      $('count-note').value = '';
      await Promise.all([loadIngredients(false), loadCountHistory(), loadCount()]);
    } catch (err) {
      setNotice($('count-status'), 'err', 'Chưa chốt được kiểm kê', errText(err) + ' Nếu mất mạng, bấm Xác nhận lần nữa, đừng nhập lại từ đầu.');
    } finally { count.saving = false; busy(btn, false); }
  }

  async function loadCountHistory() {
    const root = $('count-history');
    try {
      const r = await STAuth.api('/v1/staff/inventory/counts?limit=20');
      root.replaceChildren();
      if (!r.items || !r.items.length) { root.append(empty('art-sack', 'Chưa kiểm kê lần nào', '')); return; }
      for (const c of r.items) root.append(h('div', { class: 'history-item' }, [
        h('strong', { text: dateTime(c.confirmed_at) }),
        h('span', { class: 'small muted', text: c.ingredient_count + ' nguyên liệu · ' + c.count_id }),
        h('span', { class: 'small' }, [h('span', { class: 'diff-neg', text: 'Thiếu ' + money(c.loss_value_estimated_vnd) }), ' · ', h('span', { class: 'diff-pos', text: 'Dư ' + money(c.surplus_value_estimated_vnd) })]),
        c.note ? h('span', { class: 'small muted', text: c.note }) : null
      ]));
    } catch (e) { root.replaceChildren(h('p', { class: 'small muted', text: 'Chưa tải được lịch sử: ' + errText(e) })); }
  }

  async function reloadAll(announce) {
    busy($('inv-reload'), true);
    await Promise.all([loadIngredients(false), loadReceipts(false), loadCountHistory()]);
    busy($('inv-reload'), false);
    $('inv-updated').textContent = 'Cập nhật ' + timeOnly(new Date());
    if (announce) toast('Đã tải lại kho.', 'ok', 2200);
  }
  $('inv-reload').addEventListener('click', () => reloadAll(true));
  addLine();
  reloadAll(false);
  loadCount();
});
