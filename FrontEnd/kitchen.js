/* Bếp: hàng đợi từng phần món. Xong = trừ kho và cộng tiền vào hóa đơn. Từ chối = hết nguyên liệu (lan sang món khác) hoặc lý do khác. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const session = STAuth.requireRole('KITCHEN');
  if (!session) return;
  const UI = window.STUI;
  const { h, icon, toast, setNotice, notice, armButton, stamp, empty, ago, minutesSince, timeOnly, errText, busy, tableLabel } = UI;
  const $ = id => document.getElementById(id);
  const { refreshInput } = STShell.mount({ page: 'kitchen', session, refresh: { interval: 15000 } });

  const slips = new Map();       // item_id -> { node, item }
  let firstLoad = true;
  let loading = false;
  let acting = 0;
  let rejectItem = null;
  let rejectStage = 0;           // 0: chọn, 1: đã cảnh báo hết nguyên liệu

  function waitNode(item) {
    const m = minutesSince(item.created_at);
    const cls = 'k-wait' + (m >= 20 ? ' is-very-late' : m >= 10 ? ' is-late' : '');
    return h('span', { class: cls, attrs: { title: 'Đặt lúc ' + timeOnly(item.created_at) } }, [icon('i-clock', 'icon icon-sm'), h('span', { text: m === null ? '' : ago(item.created_at) })]);
  }

  function buildSlip(item, fresh) {
    const tableId = typeof item.table_id === 'string' && item.table_id ? item.table_id : '';
    const node = h('article', { class: 'slip k-slip' + (fresh ? ' is-new' : ''), attrs: { 'aria-label': (item.dish_name || 'Món') + ', bàn ' + (tableId ? tableLabel(tableId) : 'chưa rõ') } });
    const wait = waitNode(item);
    node.append(h('div', { class: 'k-slip-top' }, [
      h('div', { class: 'k-table' }, [h('span', { text: 'Bàn' }), h('b', { text: tableId ? tableId.replace(/^T/, '') : '?' })]),
      wait
    ]));
    node.append(h('h2', { class: 'k-dish', text: item.dish_name || item.dish_id || 'Món chưa có tên' }));
    if (item.note) node.append(h('p', { class: 'k-note' }, [icon('i-note', 'icon icon-sm'), h('span', { text: item.note })]));
    node.append(h('p', { class: 'k-meta', text: 'Đặt lúc ' + timeOnly(item.created_at) + ' · ' + (item.bill_id || '') }));
    const done = UI.button('Xong', { cls: 'btn', iconName: 'i-check' });
    const reject = UI.button('Từ chối', { cls: 'btn btn-quiet' });
    armButton(done, { label: 'Xong', armedLabel: 'Bấm lần nữa', run: () => complete(item.item_id) });
    reject.addEventListener('click', () => openReject(item.item_id));
    node.append(h('div', { class: 'k-actions' }, [done, reject]));
    return { node, wait, item };
  }

  function setLede(items, more) {
    if (!items.length) { $('k-lede').textContent = 'Không có món nào đang chờ.'; return; }
    const oldest = Math.max(...items.map(x => minutesSince(x.created_at) || 0));
    const tables = new Set(items.map(x => x.table_id)).size;
    $('k-lede').textContent = items.length + ' phần món của ' + tables + ' bàn · món chờ lâu nhất ' + (oldest < 1 ? 'vừa đặt' : oldest + ' phút') + (more ? ' · đang hiện 30 món cũ nhất' : '');
  }

  function render(items, more) {
    const board = $('k-board');
    const ids = new Set(items.map(x => x.item_id));
    for (const [idv, s] of slips) {
      if (!ids.has(idv) && !s.leaving) { s.node.remove(); slips.delete(idv); }
    }
    const placeholder = board.querySelector('.empty, .loading-row');
    if (placeholder) placeholder.remove();
    let prev = null;
    for (const item of items) {
      let s = slips.get(item.item_id);
      if (!s) { s = buildSlip(item, !firstLoad); slips.set(item.item_id, s); }
      else { const w = waitNode(item); s.wait.replaceWith(w); s.wait = w; s.item = item; }
      const want = prev ? prev.nextSibling : board.firstChild;
      if (want !== s.node) board.insertBefore(s.node, want);
      prev = s.node;
    }
    if (!items.length && !board.querySelector('.k-slip')) board.append(empty('art-pot', 'Bếp đang rảnh', 'Món khách vừa gọi sẽ tự hiện ở đây.'));
    setLede(items, more);
    firstLoad = false;
  }

  async function load(announce) {
    if (loading) return;
    loading = true;
    const btn = $('k-reload');
    busy(btn, true);
    if (firstLoad) $('k-board').replaceChildren(h('p', { class: 'loading-row', text: 'Đang tải hàng đợi…' }));
    try {
      const result = await STAuth.api('/v1/staff/kitchen/queue?limit=30');
      const items = Array.isArray(result.items) ? result.items : [];
      render(items, !!result.next_cursor);
      $('k-status').hidden = true;
      $('k-updated').textContent = 'Cập nhật ' + timeOnly(new Date());
      if (announce) toast('Đã tải lại hàng đợi.', 'ok', 2200);
    } catch (e) {
      setNotice($('k-status'), 'err', 'Không tải được hàng đợi', errText(e));
      if (firstLoad) $('k-board').replaceChildren();
    } finally {
      loading = false;
      busy(btn, false);
      auto.touch();
    }
  }

  function leave(itemId, label, kind) {
    const s = slips.get(itemId); if (!s) return;
    s.leaving = true;
    s.node.append(stamp(label, kind, true));
    for (const b of s.node.querySelectorAll('button')) b.disabled = true;
    setTimeout(() => {
      s.node.classList.add('is-leaving');
      setTimeout(() => { s.node.remove(); slips.delete(itemId); if (!$('k-board').querySelector('.k-slip')) render([], false); }, 260);
    }, 750);
  }

  async function act(itemId, action, payload) {
    acting++;
    const s = slips.get(itemId);
    if (s) for (const b of s.node.querySelectorAll('button')) b.disabled = true;
    try {
      const data = await STAuth.api('/v1/staff/kitchen/items/' + encodeURIComponent(itemId) + '/' + action, { method: 'POST', body: JSON.stringify(payload) });
      return data;
    } catch (e) {
      if (s && !s.leaving) for (const b of s.node.querySelectorAll('button')) b.disabled = false;
      throw e;
    } finally { acting--; }
  }

  async function complete(itemId) {
    const s = slips.get(itemId); if (!s) return;
    const name = s.item.dish_name || 'Món';
    try {
      await act(itemId, 'complete', { note: 'Đã chế biến xong' });
      leave(itemId, 'Đã xong', 'ok');
      toast('Xong ' + name + ' · bàn ' + tableLabel(s.item.table_id), 'ok', 2600);
    } catch (e) {
      toast('Chưa báo xong được: ' + errText(e), 'err', 6000);
      if (e.status === 409) load(false);
    }
  }

  /* ----- Từ chối ----- */
  const dlg = $('reject-dlg');
  function reasonValue() { const r = dlg.querySelector('input[name="reason"]:checked'); return r ? r.value : ''; }
  function checkedIngredients() { return [...$('reject-ings').querySelectorAll('input:checked')].map(x => ({ id: x.value, name: x.dataset.name })); }
  function syncReject() {
    const r = reasonValue();
    $('reject-stock').hidden = r !== 'stock';
    $('reject-other').hidden = r !== 'other';
    const send = $('reject-send');
    const lbl = send.querySelector('.btn-label');
    if (r === 'stock') { lbl.textContent = rejectStage ? 'Xác nhận báo hết' : 'Báo hết nguyên liệu'; send.disabled = !checkedIngredients().length; }
    else if (r === 'other') { lbl.textContent = 'Từ chối món'; send.disabled = !$('reject-note').value.trim(); }
    else { lbl.textContent = 'Từ chối món'; send.disabled = true; }
  }
  function resetStage() { rejectStage = 0; $('reject-warn').hidden = true; syncReject(); }

  function openReject(itemId) {
    const s = slips.get(itemId); if (!s) return;
    rejectItem = s.item; rejectStage = 0;
    $('reject-title').textContent = 'Từ chối ' + (s.item.dish_name || 'món');
    $('reject-what').textContent = 'Bàn ' + tableLabel(s.item.table_id) + ' · đặt lúc ' + timeOnly(s.item.created_at) + (s.item.note ? ' · khách ghi: ' + s.item.note : '');
    for (const r of dlg.querySelectorAll('input[name="reason"]')) r.checked = false;
    $('reject-note').value = '';
    const grid = $('reject-ings'); grid.replaceChildren();
    const opts = Array.isArray(s.item.ingredient_options) ? s.item.ingredient_options : [];
    for (const o of opts) {
      if (typeof o.ingredient_id !== 'string' || !o.ingredient_id) continue;
      const input = h('input', { attrs: { type: 'checkbox', value: o.ingredient_id, 'data-name': o.name || o.ingredient_id } });
      grid.append(h('label', { class: 'reason' }, [input, h('span', {}, h('b', { text: o.name || o.ingredient_id }))]));
    }
    if (!grid.children.length) grid.append(h('p', { class: 'muted small', text: 'Món này chưa có danh sách nguyên liệu. Hãy chọn Lý do khác.' }));
    $('reject-err').hidden = true;
    resetStage();
    dlg.showModal();
  }
  dlg.addEventListener('change', e => { if (e.target.name === 'reason' || e.target.type === 'checkbox') resetStage(); });
  $('reject-note').addEventListener('input', syncReject);
  $('reject-cancel').addEventListener('click', () => dlg.close());
  $('reject-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { rejectItem = null; });

  $('reject-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!rejectItem) return;
    const item = rejectItem;
    const r = reasonValue();
    let payload;
    if (r === 'other') {
      const note = $('reject-note').value.trim();
      if (!note) { $('reject-note').setAttribute('aria-invalid', 'true'); $('reject-note').focus(); return; }
      payload = { reason: 'OTHER', note };
    } else if (r === 'stock') {
      const picked = checkedIngredients();
      if (!picked.length) return;
      const names = picked.map(x => x.name).join(', ');
      if (!rejectStage) {
        rejectStage = 1;
        const warn = $('reject-warn');
        warn.replaceChildren(notice('warn', 'Kiểm tra lại trước khi gửi', names + ' sẽ được ghi là hết hẳn: tồn kho về 0, phần còn lại tính là thất thoát, và mọi món đang chờ có dùng ' + (picked.length > 1 ? 'các nguyên liệu này' : 'nguyên liệu này') + ' sẽ bị từ chối. Không hoàn tác được.'));
        warn.hidden = false;
        syncReject();
        $('reject-send').focus();
        return;
      }
      payload = { reason: 'OUT_OF_STOCK', out_ingredient_ids: picked.map(x => x.id), note: 'Bếp xác nhận đã hết: ' + names };
    } else return;

    const send = $('reject-send');
    busy(send, true);
    try {
      const data = await act(item.item_id, 'reject', payload);
      dlg.close();
      leave(item.item_id, payload.reason === 'OUT_OF_STOCK' ? 'Hết' : 'Từ chối', 'out');
      if (data && data.status === 'PROCESSING') {
        toast('Đã báo hết ' + (Array.isArray(data.ingredient_ids) ? data.ingredient_ids.length + ' nguyên liệu' : 'nguyên liệu') + '. Các món liên quan đang được từ chối theo.', 'warn', 6500);
        setTimeout(() => load(false), 2500);
      } else toast('Đã từ chối ' + (item.dish_name || 'món') + ' · bàn ' + tableLabel(item.table_id), 'ok', 3000);
    } catch (err) {
      setNotice($('reject-err'), 'err', 'Chưa từ chối được', errText(err));
    } finally { busy(send, false); syncReject(); }
  });

  /* ----- Làm mới ----- */
  const auto = UI.autoRefresh({ key: 'kitchen', interval: 15000, input: refreshInput, run: () => load(false), canRun: () => !dlg.open && acting === 0 });
  $('k-reload').addEventListener('click', () => load(true));
  setInterval(() => { for (const s of slips.values()) if (!s.leaving) { const w = waitNode(s.item); s.wait.replaceWith(w); s.wait = w; } }, 30000);
  load(false);
});
