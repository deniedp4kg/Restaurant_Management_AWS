/* Lễ tân: sơ đồ bàn, mở hóa đơn, xem và đóng hóa đơn (PAID/UNPAID) với khóa chống gửi trùng. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const session = STAuth.requireRole('RECEPTION');
  if (!session) return;
  const UI = window.STUI;
  const { h, icon, money, toast, setNotice, notice, stamp, empty, timeOnly, dateTime, ago, errText, busy, uuid } = UI;
  const $ = id => document.getElementById(id);
  const { refreshInput } = STShell.mount({ page: 'reception', session, refresh: { interval: 30000 } });

  const savedKey = idv => 'st_reception_close_' + idv;
  const getPending = idv => { try { return JSON.parse(sessionStorage.getItem(savedKey(idv)) || 'null'); } catch (_) { return null; } };
  const setPending = (idv, v) => sessionStorage.setItem(savedKey(idv), JSON.stringify(v));

  let tables = [];
  let bills = [];
  let filter = 'all';
  let current = null;            // chi tiết hóa đơn đang xem
  let draft = { unpaid: false, note: '' };
  let closing = false;
  let guests = 2;

  const STATUS = { FREE: 'Trống', OCCUPIED: 'Có khách', CLOSING: 'Đang đóng' };
  const OUTCOME = { PAID: ['Đã thu', 'ok'], UNPAID: ['Chưa thu', 'out'], EMPTY: ['Bỏ trống', 'ink'] };
  const billStamp = b => b.status === 'OPEN' ? ['Đang mở', 'ink'] : b.status === 'CLOSING' ? ['Đang đóng', 'warn'] : (OUTCOME[b.outcome] || ['Đã đóng', 'ink']);
  const tableLabel = UI.tableLabel;
  const qrUrl = idv => location.origin + '/?table=' + encodeURIComponent(idv);

  /* ----- Sơ đồ bàn ----- */
  function renderFloor() {
    const root = $('floor');
    const focusedId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.table : null;
    root.replaceChildren();
    for (const t of tables) {
      const bill = t.active_bill_id ? bills.find(b => b.bill_id === t.active_bill_id) : null;
      const cls = t.status === 'FREE' ? 'is-free' : t.status === 'CLOSING' ? 'is-closing' : 'is-busy';
      const selected = current && current.bill_id && t.active_bill_id === current.bill_id;
      const sub = t.status === 'FREE' ? 'Bấm để mở bàn' : bill && bill.opened_at ? 'Mở ' + ago(bill.opened_at) + ' trước' : (t.active_bill_id || '');
      const tile = h('button', {
        class: 'table-tile ' + cls + (selected ? ' is-selected' : ''),
        attrs: { type: 'button', 'data-table': t.table_id, 'aria-label': 'Bàn ' + tableLabel(t.name || t.table_id) + ', ' + (STATUS[t.status] || t.status) }
      }, [
        h('span', { class: 't-name', text: tableLabel(t.name || t.table_id) }),
        h('span', { class: 't-state' }, [t.status === 'CLOSING' ? null : h('b', { text: STATUS[t.status] || t.status }), h('span', { text: sub })]),
        t.status === 'FREE' ? h('span', { class: 't-icon' }, icon('i-plus')) : t.status === 'CLOSING' ? stamp('Đang đóng', 'warn') : null
      ]);
      tile.addEventListener('click', () => {
        if (t.active_bill_id) showBill(t.active_bill_id, true);
        else openDialog(t.table_id, true);
      });
      root.append(tile);
    }
    if (!tables.length) root.append(empty('art-table', 'Chưa có bàn nào', 'Thêm bàn trong hệ thống rồi tải lại trang.'));
    if (focusedId) { const f = root.querySelector('[data-table="' + focusedId + '"]'); if (f) f.focus(); }
    const busyN = tables.filter(t => t.status !== 'FREE').length;
    $('r-lede').textContent = busyN + ' bàn có khách · ' + (tables.length - busyN) + ' bàn trống';
  }

  /* ----- Danh sách hóa đơn ----- */
  function renderBills() {
    const root = $('bill-list');
    root.replaceChildren();
    const list = bills.filter(b => filter === 'all' ? true : filter === 'open' ? b.status !== 'CLOSED' : b.status === 'CLOSED');
    for (const b of list) {
      const [label, kind] = billStamp(b);
      const row = h('button', { class: 'bill-row', attrs: { type: 'button', 'aria-current': current && current.bill_id === b.bill_id ? 'true' : null } }, [
        h('span', { class: 't', text: tableLabel(b.table_id) }),
        h('span', { class: 'bill-mid' }, [b.status === 'CLOSED' ? stamp(label, kind) : h('span', { class: 'tag tag-' + ({ ok: 'ok', out: 'out', warn: 'warn' }[kind] || 'clay'), text: label }), h('span', { class: 'id', text: b.bill_id })]),
        h('span', { class: 'small muted', text: timeOnly(b.closed_at || b.opened_at) })
      ]);
      row.addEventListener('click', () => showBill(b.bill_id, true));
      root.append(row);
    }
    if (!list.length) root.append(h('p', { class: 'muted small', attrs: { style: 'padding:14px 4px' }, text: filter === 'open' ? 'Không có hóa đơn nào đang mở.' : 'Chưa có hóa đơn nào.' }));
  }
  for (const chip of document.querySelectorAll('[data-filter]')) chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    for (const c of document.querySelectorAll('[data-filter]')) c.setAttribute('aria-pressed', String(c === chip));
    renderBills();
  });

  async function refreshLists(announce) {
    busy($('r-reload'), true);
    try {
      const [t, b] = await Promise.all([STAuth.api('/v1/staff/tables'), STAuth.api('/v1/staff/bills?limit=50')]);
      tables = Array.isArray(t.tables) ? t.tables : [];
      bills = Array.isArray(b.bills) ? b.bills : [];
      renderFloor(); renderBills();
      $('r-status').hidden = true;
      $('r-updated').textContent = 'Cập nhật ' + timeOnly(new Date());
      if (announce) toast('Đã tải lại bàn và hóa đơn.', 'ok', 2200);
    } catch (e) {
      setNotice($('r-status'), 'err', 'Không tải được bàn và hóa đơn', errText(e));
    } finally { busy($('r-reload'), false); auto.touch(); }
  }

  /* ----- Chi tiết hóa đơn ----- */
  function panelHeader(b) {
    const [label, kind] = billStamp(b);
    const close = h('button', { class: 'btn btn-ghost btn-icon btn-sm', attrs: { type: 'button', 'aria-label': 'Đóng bảng chi tiết' } }, icon('i-x'));
    close.addEventListener('click', () => { current = null; $('bill-panel').hidden = true; renderFloor(); renderBills(); });
    return h('div', { class: 'bill-head' }, [
      h('div', {}, [h('h2', { text: 'Bàn ' + tableLabel(b.table_id) }), h('p', { class: 'small muted', text: b.bill_id + ' · mở ' + dateTime(b.opened_at) + (b.closed_at ? ' · đóng ' + dateTime(b.closed_at) : '') })]),
      h('div', { attrs: { style: 'display:flex;gap:10px;align-items:flex-start' } }, [stamp(label, kind), close])
    ]);
  }

  function renderDetail(focusClose) {
    const b = current; const panel = $('bill-panel');
    panel.hidden = false;
    panel.replaceChildren(panelHeader(b));

    if (b.status === 'OPEN') {
      const copy = h('button', { class: 'btn btn-quiet btn-sm', attrs: { type: 'button' } }, [icon('i-copy', 'icon icon-sm'), h('span', { class: 'btn-label', text: 'Chép link' })]);
      copy.addEventListener('click', async () => { const ok = await UI.copyText(qrUrl(b.table_id)); toast(ok ? 'Đã chép link gọi món của bàn ' + tableLabel(b.table_id) + '.' : 'Không chép được, hãy bôi đen để chép.', ok ? 'ok' : 'err'); });
      const openLink = h('a', { class: 'btn btn-ghost btn-sm btn-icon', attrs: { href: qrUrl(b.table_id), target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Mở trang gọi món của bàn ' + tableLabel(b.table_id) } }, icon('i-link', 'icon icon-sm'));
      panel.append(h('div', { class: 'qr-link' }, [h('code', { text: qrUrl(b.table_id) }), copy, openLink]));
    }

    const c = b.counts || {};
    panel.append(h('div', { class: 'counts' }, [
      h('div', {}, [h('b', { text: String(c.ORDERED ?? 0) }), h('span', { text: 'Đang chờ bếp' })]),
      h('div', {}, [h('b', { text: String(c.COMPLETED ?? 0) }), h('span', { text: 'Đã ra món' })]),
      h('div', {}, [h('b', { text: String(c.REJECTED ?? 0) }), h('span', { text: 'Bị từ chối' })])
    ]));

    const items = h('div');
    for (const it of (b.items || [])) {
      const st = String(it.status || '');
      const tag = st === 'COMPLETED' ? ['Đã ra', 'ok'] : st === 'REJECTED' ? ['Từ chối', 'out'] : ['Đang chờ', 'warn'];
      const info = [it.note ? 'Khách ghi: ' + it.note : '', it.reason ? 'Lý do: ' + it.reason : '', it.source === 'AUTO_COMPLETED_ON_CLOSE' ? 'Tự tính khi đóng hóa đơn' : '', it.kitchen_note && st !== 'COMPLETED' ? 'Bếp: ' + it.kitchen_note : ''].filter(Boolean).join(' · ');
      items.append(h('div', { class: 'portion' + (st === 'REJECTED' ? ' is-rejected' : '') }, [
        h('div', {}, [h('div', { class: 'p-name' }, [h('span', { class: 'tag tag-' + tag[1], text: tag[0] }), ' ', it.dish_name || it.dish_id]), info ? h('div', { class: 'p-info', text: info }) : null]),
        h('div', { class: 'p-price', text: st === 'REJECTED' ? 'Không tính' : money(it.price_vnd) })
      ]));
    }
    if (!(b.items || []).length) items.append(h('p', { class: 'muted small', attrs: { style: 'padding:8px 0' }, text: 'Bàn chưa gọi món nào.' }));
    panel.append(items);

    const closed = b.status === 'CLOSED';
    panel.append(h('div', { class: 'totals' }, [
      h('div', {}, [h('span', { class: 'muted', text: 'Đã ra món' }), h('span', { text: money(b.completed_total_vnd) })]),
      closed ? null : h('div', {}, [h('span', { class: 'muted', text: 'Còn chờ bếp' }), h('span', { text: money(b.pending_total_vnd) })]),
      h('div', {}, [h('span', { text: closed ? 'Tổng hóa đơn' : 'Tạm tính nếu đóng ngay' }), h('b', { text: money(closed ? b.total_vnd : b.estimated_total_vnd) })])
    ]));

    if (closed) {
      sessionStorage.removeItem(savedKey(b.bill_id));
      const copyBill = h('button', { class: 'btn btn-quiet', attrs: { type: 'button', style: 'margin-top:16px' } }, [icon('i-receipt'), h('span', { class: 'btn-label', text: 'Chép nội dung hóa đơn' })]);
      copyBill.addEventListener('click', async () => {
        const lines = ['SECURETABLE', 'Hóa đơn ' + b.bill_id, 'Bàn ' + tableLabel(b.table_id), 'Kết quả: ' + (OUTCOME[b.outcome] || [b.outcome])[0], 'Đóng lúc: ' + dateTime(b.closed_at), ''];
        for (const it of b.items || []) if (it.status === 'COMPLETED') lines.push((it.dish_name || it.dish_id) + ': ' + money(it.price_vnd));
        lines.push('', 'Tổng: ' + money(b.total_vnd));
        const ok = await UI.copyText(lines.join('\n'));
        toast(ok ? 'Đã chép hóa đơn.' : 'Không chép được.', ok ? 'ok' : 'err');
      });
      if (b.close_note) panel.append(h('p', { class: 'small muted', attrs: { style: 'margin-top:12px' }, text: 'Ghi chú: ' + b.close_note }));
      panel.append(copyBill);
      return;
    }

    // Biểu mẫu đóng hóa đơn
    const isClosingState = b.status === 'CLOSING';
    if (isClosingState) {
      const original = { key: b.close_request_key, unpaid: !!b.close_unpaid, note: b.close_note || '' };
      setPending(b.bill_id, original);
      draft = { unpaid: original.unpaid, note: original.note };
    }
    const form = h('form', { attrs: { novalidate: true, style: 'margin-top:18px' } });
    const seg = h('div', { class: 'seg', attrs: { role: 'radiogroup', 'aria-label': 'Thanh toán' } });
    for (const [val, text] of [['PAID', 'Đã thu tiền'], ['UNPAID', 'Chưa thu']]) {
      const input = h('input', { attrs: { type: 'radio', name: 'pay', value: val } });
      input.checked = (val === 'UNPAID') === draft.unpaid;
      input.disabled = isClosingState;
      input.addEventListener('change', () => { draft.unpaid = val === 'UNPAID'; noteLabel.textContent = draft.unpaid ? 'Ghi chú (bắt buộc khi chưa thu)' : 'Ghi chú (không bắt buộc)'; });
      seg.append(h('label', {}, [input, h('span', { text })]));
    }
    const noteLabel = h('span', { text: draft.unpaid ? 'Ghi chú (bắt buộc khi chưa thu)' : 'Ghi chú (không bắt buộc)' });
    const note = h('textarea', { class: 'textarea', attrs: { maxlength: 400, rows: 2, placeholder: 'Ví dụ: Khách chuyển khoản, hẹn thanh toán tối nay…' } });
    note.value = draft.note; note.disabled = isClosingState;
    note.addEventListener('input', () => { draft.note = note.value; note.removeAttribute('aria-invalid'); });
    const err = h('div', { hidden: true });
    const submit = h('button', { class: 'btn btn-danger btn-block btn-lg', attrs: { type: 'submit' } }, [icon('i-receipt'), h('span', { class: 'btn-label', text: isClosingState ? 'Tiếp tục đóng hóa đơn' : 'Đóng hóa đơn' })]);
    UI.append(form, [
      h('hr', { class: 'rule' }),
      h('div', { class: 'field' }, [h('span', { text: 'Thanh toán' }), seg]),
      h('label', { class: 'field', attrs: { style: 'margin-top:12px' } }, [noteLabel, note]),
      isClosingState ? h('div', { attrs: { style: 'margin-top:12px' } }, notice('warn', 'Hóa đơn đang đóng dở', 'Giữ nguyên cách thanh toán và ghi chú, bấm Tiếp tục để hoàn tất.')) : null,
      err,
      h('div', { attrs: { style: 'margin-top:14px' } }, submit)
    ]);
    form.addEventListener('submit', e => { e.preventDefault(); confirmClose(note, err, submit); });
    panel.append(form);
    if (focusClose) submit.focus();
  }

  async function showBill(billId, scroll) {
    const panel = $('bill-panel');
    const switching = !current || current.bill_id !== billId;
    if (switching) {
      const saved = getPending(billId);
      draft = saved ? { unpaid: !!saved.unpaid, note: saved.note || '' } : { unpaid: false, note: '' };
      panel.hidden = false;
      panel.replaceChildren(h('p', { class: 'loading-row', text: 'Đang mở hóa đơn…' }));
    }
    try {
      current = await STAuth.api('/v1/staff/bills/' + encodeURIComponent(billId));
      renderDetail(false);
      renderFloor(); renderBills();
      if (scroll && window.matchMedia('(max-width: 1100px)').matches) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      panel.replaceChildren(notice('err', 'Không mở được hóa đơn', errText(e)));
    }
  }

  async function confirmClose(note, err, submit) {
    const b = current; if (!b || b.status === 'CLOSED' || closing) return;
    const unpaid = draft.unpaid; const text = draft.note.trim();
    if (unpaid && !text) { note.setAttribute('aria-invalid', 'true'); setNotice(err, 'err', 'Cần ghi chú', 'Hóa đơn chưa thu phải có ghi chú để đối soát sau.'); note.focus(); return; }
    err.hidden = true;
    const waiting = (b.counts && b.counts.ORDERED) || 0;
    const body = h('div', {}, [
      h('p', { text: waiting ? waiting + ' phần món còn chờ bếp sẽ được tính là đã ra món và trừ kho khi đóng.' : 'Khách sẽ không gọi thêm được và bàn sẽ được trả về trạng thái trống.' }),
      h('dl', { class: 'kv' }, [
        h('dt', { text: 'Bàn' }), h('dd', { text: tableLabel(b.table_id) }),
        h('dt', { text: 'Thanh toán' }), h('dd', { text: unpaid ? 'Chưa thu' : 'Đã thu tiền' }),
        h('dt', { text: 'Tạm tính' }), h('dd', { text: money(b.estimated_total_vnd) })
      ]),
      text ? h('p', { class: 'small muted', attrs: { style: 'margin-top:10px' }, text: 'Ghi chú: ' + text }) : null
    ]);
    const ok = await UI.confirm({ title: 'Đóng hóa đơn bàn ' + tableLabel(b.table_id) + '?', body, confirm: 'Đóng hóa đơn', tone: 'danger' });
    if (!ok) return;
    const old = getPending(b.bill_id);
    const saved = old && old.unpaid === unpaid && old.note === text ? old : { key: uuid(), unpaid, note: text };
    setPending(b.bill_id, saved);   // từ đây mọi lần gửi lại dùng đúng khóa và nội dung này
    closing = true; busy(submit, true);
    try {
      const result = await STAuth.api('/v1/staff/bills/' + encodeURIComponent(b.bill_id) + '/close', {
        method: 'POST', headers: { 'Idempotency-Key': saved.key }, body: JSON.stringify({ unpaid: saved.unpaid, note: saved.note })
      });
      if (result.status === 'CLOSED') {
        sessionStorage.removeItem(savedKey(b.bill_id));
        toast('Đã đóng hóa đơn bàn ' + tableLabel(b.table_id) + ' · ' + (OUTCOME[result.outcome] || [result.outcome])[0] + ' · ' + money(result.total_vnd), 'ok', 5000);
      } else toast(result.message || 'Hóa đơn đang được đóng. Bấm Tiếp tục để hoàn tất.', 'warn', 6000);
      await Promise.all([refreshLists(false), showBill(b.bill_id, false)]);
    } catch (e) {
      setNotice(err, 'err', 'Chưa đóng được hóa đơn', errText(e) + ' Nếu mất mạng, bấm đóng lại và giữ nguyên nội dung, hệ thống không tính trùng.');
    } finally { closing = false; busy(submit, false); }
  }

  /* ----- Mở bàn ----- */
  const openDlg = $('open-dlg');
  function setGuests(n) { guests = Math.max(1, Math.min(50, n)); $('guests-out').textContent = String(guests); $('guests-dec').disabled = guests <= 1; $('guests-inc').disabled = guests >= 50; }
  function openDialog(tableId, fixed) {
    $('open-table').value = tableId || '';
    $('open-table').readOnly = !!fixed;
    $('open-title').textContent = fixed ? 'Mở bàn ' + tableLabel(tableId) : 'Mở bàn theo mã';
    $('open-err').hidden = true;
    setGuests(2);
    openDlg.showModal();
    (fixed ? $('open-send') : $('open-table')).focus();
  }
  $('guests-dec').addEventListener('click', () => setGuests(guests - 1));
  $('guests-inc').addEventListener('click', () => setGuests(guests + 1));
  for (const b of openDlg.querySelectorAll('[data-close]')) b.addEventListener('click', () => openDlg.close());
  $('r-manual').addEventListener('click', () => openDialog('', false));
  $('open-form').addEventListener('submit', async e => {
    e.preventDefault();
    const idv = $('open-table').value.trim().toUpperCase();
    if (!/^T[A-Z0-9_-]{1,30}$/.test(idv)) { setNotice($('open-err'), 'err', 'Mã bàn chưa đúng', 'Mã bàn bắt đầu bằng chữ T, ví dụ T01.'); $('open-table').focus(); return; }
    const send = $('open-send'); busy(send, true);
    try {
      const data = await STAuth.api('/v1/staff/bills', { method: 'POST', headers: { 'Idempotency-Key': uuid() }, body: JSON.stringify({ table_id: idv, guest_count: guests }) });
      openDlg.close();
      toast('Đã mở bàn ' + tableLabel(idv) + ' cho ' + guests + ' khách.', 'ok');
      await refreshLists(false);
      await showBill(data.bill_id, true);
    } catch (err) {
      setNotice($('open-err'), 'err', 'Chưa mở được bàn', errText(err));
    } finally { busy(send, false); }
  });

  /* ----- Làm mới ----- */
  const editing = () => openDlg.open || closing || !!document.querySelector('dialog.dlg[open]') || (document.activeElement && document.activeElement.tagName === 'TEXTAREA');
  const auto = UI.autoRefresh({
    key: 'reception', interval: 30000, input: refreshInput, canRun: () => !editing(),
    run: async () => { await refreshLists(false); if (current && current.status !== 'CLOSED' && !editing()) await showBill(current.bill_id, false); }
  });
  $('r-reload').addEventListener('click', async () => { await refreshLists(true); if (current) showBill(current.bill_id, false); });
  refreshLists(false);
});
