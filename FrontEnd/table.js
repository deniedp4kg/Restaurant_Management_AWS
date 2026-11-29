/* Trang khách gọi món qua QR. Mã bàn chỉ lấy từ URL; quyền đặt món do API xác minh qua guest session. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { h, icon, money, uuid, notice, toast, stamp, empty, button, tableLabel } = window.STUI;
  const $ = id => document.getElementById(id);

  const params = new URLSearchParams(location.search);
  const tableId = (params.get('table') || '').trim().toUpperCase();
  const validTable = /^T[A-Z0-9_-]{1,30}$/.test(tableId);

  const cart = new Map();          // dish_id -> số phần
  let orderHistory = [];          // món của bill đang mở, lấy từ DynamoDB
  let historyLoading = false;
  let historyError = '';
  let historyLoaded = false;
  let dishes = [];
  let guestToken = '';
  let pendingKey = null;           // giữ nguyên khi gửi lại cùng một đơn
  let sending = false;
  const rows = new Map();          // dish_id -> { control }

  if (!validTable) {
    $('no-table').hidden = false;
    if (tableId) $('no-table-title').textContent = 'Mã bàn không đúng';
    return;
  }
  $('guest').hidden = false;
  $('table-chip').hidden = false;
  const label = tableLabel(tableId);
  $('chip-id').textContent = label;
  $('cart-title').textContent = 'Đơn của bàn ' + label;
  $('sheet-title').textContent = 'Đơn của bàn ' + label;
  document.title = 'Gọi món · Bàn ' + label + ' · SecureTable';

  async function api(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (guestToken) headers.Authorization = 'Bearer ' + guestToken;
    const res = await fetch('/v1' + path, { ...options, headers, cache: 'no-store' });
    let data = {};
    try { data = await res.json(); } catch (_) { /* không có body */ }
    if (!res.ok) { const e = new Error('HTTP ' + res.status); e.status = res.status; e.data = data; throw e; }
    return data;
  }

  const maxOf = d => (Number.isFinite(Number(d.max_portions)) ? Math.max(0, Number(d.max_portions)) : 10);
  const isOff = d => d.availability === 'UNAVAILABLE' || Number(d.max_portions) === 0;
  const findDish = id => dishes.find(d => d.dish_id === id);

  function cartCount() { let n = 0; for (const q of cart.values()) n += q; return n; }
  function cartTotal() { let t = 0; for (const [id, q] of cart) { const d = findDish(id); if (d) t += Number(d.price_vnd) * q; } return t; }

  function change(id, delta) {
    const d = findDish(id);
    if (!d || !guestToken || isOff(d) || sending) return;
    const next = Math.max(0, Math.min(maxOf(d), (cart.get(id) || 0) + delta));
    if (next) cart.set(id, next); else cart.delete(id);
    pendingKey = null;
    renderControl(d);
    renderCart();
  }

  function stepper(d, compact) {
    const q = cart.get(d.dish_id) || 0;
    const dec = h('button', { class: 'btn btn-quiet', attrs: { type: 'button', 'aria-label': 'Bớt một ' + d.name, 'data-role': 'dec' }, on: { click: () => change(d.dish_id, -1) } }, icon(q === 1 && !compact ? 'i-trash' : 'i-minus'));
    const out = h('output', { text: String(q), attrs: { 'aria-live': 'polite', 'aria-label': 'Số phần ' + d.name } });
    const inc = h('button', { class: 'btn', attrs: { type: 'button', 'aria-label': 'Thêm một ' + d.name, 'data-role': 'inc' }, on: { click: () => change(d.dish_id, 1) } }, icon('i-plus'));
    inc.disabled = q >= maxOf(d);
    return h('div', { class: 'stepper' }, [dec, out, inc]);
  }

  function renderControl(d) {
    const row = rows.get(d.dish_id);
    if (!row) return;
    const focusedRole = row.control.contains(document.activeElement) ? document.activeElement.dataset.role : null;
    let node;
    if (isOff(d)) node = stamp('Hết món', 'out');
    else if (!cart.get(d.dish_id)) {
      node = h('button', { class: 'btn add-btn', attrs: { type: 'button', 'aria-label': 'Thêm ' + d.name, 'data-role': 'add' }, on: { click: () => change(d.dish_id, 1) } }, icon('i-plus', 'icon icon-lg'));
      node.disabled = !guestToken;
    } else node = stepper(d);
    row.control.replaceChildren(node);
    if (focusedRole) {
      const target = row.control.querySelector('[data-role="' + focusedRole + '"]') || row.control.querySelector('button');
      if (target) target.focus();
    }
  }

  function renderMenu() {
    const root = $('menu');
    root.removeAttribute('aria-busy');
    root.replaceChildren();
    rows.clear();
    if (!dishes.length) { root.append(empty('art-bowl', 'Thực đơn đang trống', 'Nhà hàng chưa bày món nào. Hỏi nhân viên giúp bạn nhé.')); return; }
    for (const d of dishes) {
      const info = h('div', {}, [
        h('div', { class: 'dish-name', text: d.name }),
        d.description ? h('div', { class: 'dish-desc', text: d.description }) : null,
        h('div', { class: 'dish-price', text: money(d.price_vnd) })
      ]);
      const control = h('div');
      root.append(h('div', { class: 'dish' + (isOff(d) ? ' is-off' : '') }, [info, control]));
      rows.set(d.dish_id, { control });
      renderControl(d);
    }
  }

  function cartBody() {
    const frag = document.createDocumentFragment();
    if (!cart.size) frag.append(h('p', { class: 'muted', text: 'Chưa chọn món nào. Bấm dấu + cạnh món bạn muốn.' }));
    for (const [id, q] of cart) {
      const d = findDish(id); if (!d) continue;
      frag.append(h('div', { class: 'cart-line' }, [
        h('div', {}, [h('strong', { text: d.name }), h('small', { text: money(d.price_vnd) + ' × ' + q })]),
        stepper(d, true)
      ]));
    }
    frag.append(h('div', { class: 'cart-total' }, [h('span', { class: 'muted', text: 'Tạm tính' }), h('b', { text: money(cartTotal()) })]));
    const send = button(sending ? 'Đang gửi…' : 'Gửi bếp', { cls: 'btn btn-lg btn-block', iconName: 'i-arrow', on: { click: sendOrder } });
    send.disabled = !guestToken || !cart.size || sending;
    if (sending) send.setAttribute('aria-busy', 'true');
    frag.append(send);
    if (lastError) frag.append(h('div', { class: 'g-err' }, notice('err', 'Chưa gửi được', lastError)));
    const historyBox = h('section', { class: 'order-history' });
    const refresh = button(historyLoading ? 'Đang tải…' : 'Làm mới', {
      cls: 'btn btn-quiet btn-sm', iconName: 'i-refresh', on: { click: loadOrders }
    });
    refresh.disabled = !guestToken || historyLoading;
    historyBox.append(h('div', { class: 'order-history-head' }, [
      h('h3', { text: 'Món đã đặt' }), refresh
    ]));
    if (historyError) historyBox.append(notice('warn', 'Chưa cập nhật được đơn', historyError));
    if (historyLoading && !historyLoaded) {
      historyBox.append(h('p', { class: 'muted small', text: 'Đang tải món đã đặt…' }));
    } else if (!orderHistory.length) {
      historyBox.append(h('p', { class: 'muted small', text: historyLoaded ? 'Bàn chưa đặt món nào.' : 'Bấm Làm mới để xem món đã đặt.' }));
    } else {
      const list = h('div', { class: 'order-history-list' });
      // One DynamoDB OrderItem represents one portion. Group only identical
      // portions with the same status/price/reason for easier viewing.
      const grouped = new Map();
      for (const item of orderHistory) {
        const key = JSON.stringify([item.dish_id, item.dish_name, item.unit_price_vnd, item.status, item.reason, item.note]);
        const current = grouped.get(key);
        if (current) current.qty++;
        else grouped.set(key, { ...item, qty: 1 });
      }
      const labels = { ORDERED: 'Đang chờ', COMPLETED: 'Hoàn tất', REJECTED: 'Từ chối' };
      for (const item of grouped.values()) {
        const label = labels[item.status] || item.status;
        const cls = item.status === 'COMPLETED' ? 'order-status-ok' : item.status === 'REJECTED' ? 'order-status-out' : 'order-status-warn';
        const meta = [money(Number(item.unit_price_vnd) * item.qty)];
        if (item.note) meta.push('Ghi chú: ' + item.note);
        if (item.status === 'REJECTED' && item.reason) meta.push('Lý do: ' + item.reason);
        list.append(h('div', { class: 'order-history-line' }, [
          h('div', {}, [h('strong', { text: item.dish_name + ' × ' + item.qty }), h('small', { text: meta.join(' · ') })]),
          h('span', { class: 'order-status ' + cls, text: label })
        ]));
      }
      historyBox.append(list);
      const total = orderHistory.reduce((sum, item) => item.status === 'REJECTED' ? sum : sum + Number(item.unit_price_vnd || 0), 0);
      historyBox.append(h('div', { class: 'cart-total order-history-total' }, [
        h('span', { class: 'muted small', text: 'Tạm tính (món đang chờ + hoàn tất)' }),
        h('b', { text: money(total) })
      ]));
    }
    frag.append(historyBox);
    return frag;
  }
  let lastError = '';

  function renderCart() {
    $('cart-panel-body').replaceChildren(cartBody());
    if ($('cart-sheet').open) $('cart-sheet-body').replaceChildren(cartBody());
    const n = cartCount();
    const orderedN = orderHistory.length;
    $('cart-bar').hidden = n === 0 && orderedN === 0;
    $('bar-total').textContent = n ? money(cartTotal()) : 'Món đã đặt';
    $('bar-count').textContent = n ? n + ' món trong giỏ' : orderedN + ' món';
    $('order-count').textContent = orderedN ? '(' + orderedN + ')' : '';
    const barSend = $('bar-send');
    barSend.querySelector('.btn-label').textContent = n ? (sending ? 'Đang gửi…' : 'Gửi bếp') : 'Xem lại';
    barSend.disabled = n ? (!guestToken || sending) : false;
    if (sending) barSend.setAttribute('aria-busy', 'true'); else barSend.removeAttribute('aria-busy');
  }

  async function loadOrders() {
    if (!guestToken || historyLoading) return;
    const requestingToken = guestToken;
    historyLoading = true;
    historyError = '';
    renderCart();
    try {
      const response = await api('/guest/orders', { method: 'GET' });
      if (guestToken !== requestingToken) return;
      if (!Array.isArray(response.items)) throw new Error('Phản hồi API không hợp lệ');
      orderHistory = response.items;
      historyLoaded = true;
    } catch (e) {
      if (guestToken !== requestingToken) return;
      if (e.status === 401 || e.status === 403 || e.status === 409) {
        orderHistory = [];
        historyLoaded = false;
        historyError = 'Phiên hoặc hóa đơn không còn hiệu lực. Bấm Thử lại để mở lại thực đơn.';
        showState('warn', 'Không thể xem món đã đặt', historyError, true);
      } else {
        historyError = 'Không tải được dữ liệu mới. Món đang hiển thị có thể chưa cập nhật.';
      }
    } finally {
      if (guestToken === requestingToken) {
        historyLoading = false;
        renderCart();
      }
    }
  }

  function showState(kind, title, text, retry) {
    const box = $('g-status');
    box.hidden = false;
    box.replaceChildren(notice(kind, title, text));
    if (retry) box.append(h('div', { attrs: { style: 'margin-top:12px' } }, button('Thử lại', { cls: 'btn btn-quiet', iconName: 'i-refresh', on: { click: start } })));
  }

  async function start() {
    $('g-status').hidden = true;
    guestToken = '';
    orderHistory = [];
    historyLoaded = false;
    historyError = '';
    historyLoading = false;
    lastError = '';
    const root = $('menu');
    root.setAttribute('aria-busy', 'true');
    root.replaceChildren(h('p', { class: 'loading-row', text: 'Đang mở thực đơn của bàn…' }));
    renderCart();
    try {
      const session = await api('/guest/sessions', { method: 'POST', body: JSON.stringify({ table_id: tableId }) });
      if (!session.guest_session_token) throw new Error('Thiếu phiên gọi món');
      guestToken = session.guest_session_token;
      const result = await api('/guest/menu', { method: 'GET' });
      const raw = Array.isArray(result) ? result : Array.isArray(result.items) ? result.items : Array.isArray(result.menu) ? result.menu : [];
      dishes = raw.filter(x => x && typeof x.dish_id === 'string' && typeof x.name === 'string' && Number.isFinite(Number(x.price_vnd)));
      for (const id of [...cart.keys()]) if (!findDish(id)) cart.delete(id);
      renderMenu();
      renderCart();
      await loadOrders();
    } catch (e) {
      guestToken = '';
      root.removeAttribute('aria-busy');
      if (e.status === 409) {
        root.replaceChildren(empty('art-bowl', 'Bàn chưa được mở', 'Nhờ nhân viên mở bàn ' + label + ' cho bạn, rồi bấm Thử lại.'));
        root.firstElementChild.append(button('Thử lại', { cls: 'btn', iconName: 'i-refresh', on: { click: start } }));
      } else if (e.status === 401 || e.status === 403) {
        root.replaceChildren();
        showState('err', 'Chưa xác nhận được bàn', 'Bấm Thử lại. Nếu vẫn lỗi, nhờ nhân viên kiểm tra giúp.', true);
      } else {
        root.replaceChildren();
        showState('warn', 'Chưa kết nối được nhà hàng', 'Mạng có thể đang chập chờn. Kiểm tra kết nối rồi bấm Thử lại.', true);
      }
      renderCart();
    }
  }

  async function sendOrder() {
    if (!guestToken || !cart.size || sending) return;
    const items = [...cart].map(([dish_id, qty]) => ({ dish_id, qty }));
    const snapshot = items.map(x => ({ name: (findDish(x.dish_id) || {}).name || x.dish_id, qty: x.qty }));
    if (!pendingKey) pendingKey = uuid();
    sending = true; lastError = '';
    renderCart();
    try {
      await api('/guest/orders', { method: 'POST', headers: { 'Idempotency-Key': pendingKey }, body: JSON.stringify({ items }) });
      cart.clear();
      pendingKey = null;
      sending = false;
      for (const d of dishes) renderControl(d);
      renderCart();
      if ($('cart-sheet').open) $('cart-sheet').close();
      toast('Đã gửi ' + snapshot.reduce((n, s) => n + s.qty, 0) + ' món tới bếp. Gọi thêm lúc nào cũng được.', 'ok', 5200);
      await loadOrders();
    } catch (e) {
      sending = false;
      if (e.status === 401 || e.status === 403) {
        guestToken = '';
        lastError = 'Phiên gọi món đã hết. Bấm Thử lại ở đầu trang để mở lại, món đã chọn vẫn còn.';
        showState('warn', 'Phiên gọi món đã hết', 'Bàn có thể vừa được đóng. Bấm Thử lại để tiếp tục.', true);
        for (const d of dishes) renderControl(d);
      } else if (e.status === 409) {
        lastError = 'Có món vừa hết hoặc bàn vừa đóng. Kiểm tra lại đơn rồi gửi lại.';
      } else {
        lastError = 'Mạng chập chờn. Bấm Gửi bếp lần nữa, món sẽ không bị gửi trùng.';
      }
      renderCart();
    }
  }

  function openSheet() {
    $('cart-sheet-body').replaceChildren(cartBody());
    if (!$('cart-sheet').open) $('cart-sheet').showModal();
  }
  function openHistory() {
    if (window.matchMedia('(min-width: 960px)').matches) {
      $('cart-panel-body').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      openSheet();
      const history = $('cart-sheet-body').querySelector('.order-history');
      if (history) history.scrollIntoView({ block: 'nearest' });
    }
    loadOrders();
  }
  $('open-sheet').addEventListener('click', openSheet);
  $('view-orders').addEventListener('click', openHistory);
  $('bar-send').addEventListener('click', () => { if (cartCount()) sendOrder(); else openSheet(); });
  $('close-sheet').addEventListener('click', () => $('cart-sheet').close());
  $('cart-sheet').addEventListener('click', e => { if (e.target === $('cart-sheet')) $('cart-sheet').close(); });
  start();
});
