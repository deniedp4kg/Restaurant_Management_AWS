/* SecureTable — tiện ích giao diện dùng chung (không phụ thuộc thư viện).
   Mọi dữ liệu từ API đều được gán bằng textContent, không dùng innerHTML. */
(() => {
  'use strict';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const SPRITE = '/icons.svg';
  const TZ = 'Asia/Ho_Chi_Minh';

  function h(tag, opts, children) {
    const node = document.createElement(tag);
    const o = opts || {};
    if (o.class) node.className = o.class;
    if (o.text !== undefined && o.text !== null) node.textContent = String(o.text);
    if (o.attrs) for (const [k, v] of Object.entries(o.attrs)) if (v !== undefined && v !== null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
    if (o.on) for (const [k, fn] of Object.entries(o.on)) node.addEventListener(k, fn);
    if (o.hidden) node.hidden = true;
    append(node, children);
    return node;
  }
  function append(node, children) {
    if (children === undefined || children === null) return node;
    for (const c of [].concat(children)) {
      if (c === null || c === undefined || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }
  function icon(name, cls) {
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', cls || 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVGNS, 'use');
    use.setAttribute('href', SPRITE + '#' + name);
    svg.append(use);
    return svg;
  }
  function art(name, label) {
    const svg = icon(name, 'art');
    svg.setAttribute('viewBox', '0 0 160 120');
    if (label) { svg.removeAttribute('aria-hidden'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); }
    return svg;
  }

  /* ---------- Định dạng ---------- */
  const moneyFmt = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
  const money = v => moneyFmt.format(Math.round(Number(v) || 0));
  const num = (v, max = 3) => (Number(v) || 0).toLocaleString('vi-VN', { maximumFractionDigits: max });
  function toDate(v) { const d = v ? new Date(v) : null; return d && Number.isFinite(d.getTime()) ? d : null; }
  const partsFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hourCycle: 'h23' });
  function dateTime(v) {
    const d = toDate(v); if (!d) return '—';
    const p = Object.fromEntries(partsFmt.formatToParts(d).map(x => [x.type, x.value]));
    return p.day + '/' + p.month + ' ' + p.hour + ':' + p.minute;
  }
  function dateTimeFull(v) {
    const d = toDate(v); if (!d) return '—';
    return new Intl.DateTimeFormat('vi-VN', { timeZone: TZ, dateStyle: 'short', timeStyle: 'medium' }).format(d);
  }
  function timeOnly(v) {
    const d = toDate(v); if (!d) return '—';
    return new Intl.DateTimeFormat('vi-VN', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d);
  }
  function minutesSince(v) { const d = toDate(v); return d ? Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000)) : null; }
  function ago(v) {
    const m = minutesSince(v);
    if (m === null) return '';
    if (m < 1) return 'vừa xong';
    if (m < 60) return m + ' phút';
    const hh = Math.floor(m / 60);
    return hh + ' giờ ' + (m % 60 ? (m % 60) + ' phút' : '');
  }
  const todayVN = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  function shiftDate(iso, delta) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
  }
  const dayLabel = iso => String(iso || '').slice(8, 10) + '/' + String(iso || '').slice(5, 7);
  function longDate() {
    return new Intl.DateTimeFormat('vi-VN', { timeZone: TZ, weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
  }
  const tableLabel = idv => String(idv || '?').replace(/^T/, '');
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2));

  /* ---------- Thông báo ---------- */
  const NOTICE_ICON = { ok: 'i-ok', warn: 'i-alert', err: 'i-alert', info: 'i-info' };
  function notice(kind, title, text) {
    const k = kind || 'info';
    const body = h('div');
    if (title) body.append(h('strong', { text: title }));
    if (text) body.append(h('span', { text }));
    return h('div', { class: 'notice' + (k === 'info' ? '' : ' notice-' + k), attrs: { role: k === 'err' ? 'alert' : 'status' } }, [icon(NOTICE_ICON[k] || 'i-info'), body]);
  }
  function setNotice(container, kind, title, text) {
    if (!container) return;
    container.replaceChildren(notice(kind, title, text));
    container.hidden = false;
  }
  function toast(text, kind = 'ok', ms = 4200) {
    let root = document.getElementById('toasts');
    if (!root) { root = h('div', { class: 'toasts', attrs: { id: 'toasts', 'aria-live': 'polite' } }); document.body.append(root); }
    const t = h('div', { class: 'toast toast-' + kind, attrs: { role: kind === 'err' ? 'alert' : 'status' } }, [icon(NOTICE_ICON[kind] || 'i-info'), h('span', { text })]);
    root.append(t);
    let timer = null; let left = ms; let started = Date.now();
    const leave = () => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 240); };
    const start = () => { started = Date.now(); timer = setTimeout(leave, left); };
    const pause = () => { clearTimeout(timer); left -= Date.now() - started; };
    t.addEventListener('mouseenter', pause);
    t.addEventListener('mouseleave', start);
    t.addEventListener('click', leave);
    start();
    while (root.children.length > 4) root.firstElementChild.remove();
    return t;
  }

  /* ---------- Hộp thoại xác nhận ---------- */
  function confirmBox({ title, body, confirm = 'Xác nhận', cancel = 'Quay lại', tone = 'primary' }) {
    return new Promise(resolve => {
      const dlg = h('dialog', { class: 'dlg', attrs: { 'aria-labelledby': 'dlg-title-' + Date.now() } });
      const titleId = dlg.getAttribute('aria-labelledby');
      const okBtn = h('button', { class: 'btn ' + (tone === 'danger' ? 'btn-danger' : ''), attrs: { type: 'button' }, text: confirm });
      const noBtn = h('button', { class: 'btn btn-quiet', attrs: { type: 'button' }, text: cancel });
      dlg.append(
        h('div', { class: 'dlg-head' }, h('h2', { attrs: { id: titleId }, text: title })),
        h('div', { class: 'dlg-body' }, typeof body === 'string' ? h('p', { text: body }) : body),
        h('div', { class: 'dlg-foot' }, [noBtn, okBtn])
      );
      let result = false;
      const done = v => { result = v; dlg.close(); };
      okBtn.addEventListener('click', () => done(true));
      noBtn.addEventListener('click', () => done(false));
      dlg.addEventListener('close', () => { resolve(result); setTimeout(() => dlg.remove(), 320); });
      document.body.append(dlg);
      dlg.showModal();
      noBtn.focus();
    });
  }

  /* Nút bấm hai lần: lần một đổi nhãn, lần hai mới chạy */
  function armButton(btn, { label, armedLabel, ms = 3500, run }) {
    let armed = false; let timer = null;
    const labelNode = btn.querySelector('.btn-label') || btn;
    const reset = () => { armed = false; btn.classList.remove('is-armed'); labelNode.textContent = label; clearTimeout(timer); };
    btn.addEventListener('click', async () => {
      if (btn.disabled) return;
      if (!armed) {
        armed = true; btn.classList.add('is-armed'); labelNode.textContent = armedLabel;
        timer = setTimeout(reset, ms);
        return;
      }
      reset();
      await run();
    });
    btn.addEventListener('blur', () => { if (armed) setTimeout(reset, 150); });
    return { reset };
  }

  function busy(btn, on, text) {
    if (!btn) return;
    btn.disabled = !!on;
    if (on) btn.setAttribute('aria-busy', 'true'); else btn.removeAttribute('aria-busy');
    const lbl = btn.querySelector('.btn-label');
    if (text !== undefined && lbl) lbl.textContent = text;
  }
  function button(label, { cls = 'btn', iconName, type = 'button', attrs, on } = {}) {
    return h('button', { class: cls, attrs: Object.assign({ type }, attrs || {}), on }, [iconName ? icon(iconName) : null, h('span', { class: 'btn-label', text: label })]);
  }
  function stamp(text, kind, fresh) {
    return h('span', { class: 'stamp' + (kind ? ' stamp-' + kind : '') + (fresh ? ' is-new' : ''), text });
  }
  function empty(artName, title, text) {
    return h('div', { class: 'empty' }, [art(artName), h('p', { class: 'display', text: title }), text ? h('p', { text }) : null]);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) {
      try {
        const ta = h('textarea', { attrs: { readonly: true, style: 'position:fixed;opacity:0' } }); ta.value = text;
        document.body.append(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
      } catch (__) { return false; }
    }
  }

  /* Tự làm mới theo chu kỳ: chỉ chạy khi tab đang hiện, có công tắc tắt, lưu lựa chọn */
  function autoRefresh({ key, interval, run, input, canRun }) {
    const storeKey = 'st_autorefresh_' + key;
    let enabled = localStorage.getItem(storeKey) !== 'off';
    let timer = null; let last = Date.now(); let running = false;
    if (input) { input.checked = enabled; input.addEventListener('change', () => { enabled = input.checked; localStorage.setItem(storeKey, enabled ? 'on' : 'off'); schedule(); }); }
    async function tick() {
      timer = null;
      if (!enabled || document.hidden) return;
      if ((canRun && !canRun()) || running) { schedule(); return; }
      running = true;
      try { await run(); } finally { running = false; last = Date.now(); schedule(); }
    }
    function schedule() {
      clearTimeout(timer); timer = null;
      if (!enabled || document.hidden) return;
      const wait = Math.max(500, interval - (Date.now() - last));
      timer = setTimeout(tick, wait);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearTimeout(timer); timer = null; } else schedule();
    });
    return { touch() { last = Date.now(); schedule(); }, get enabled() { return enabled; }, start() { last = Date.now(); schedule(); } };
  }

  /* Tab dùng phím mũi tên theo chuẩn WAI-ARIA */
  function tabs(list, onChange) {
    const tabsEls = [...list.querySelectorAll('[role="tab"]')];
    function select(t, focus) {
      for (const x of tabsEls) {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(x.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      }
      if (focus) t.focus();
      if (onChange) onChange(t.dataset.tab);
      if (t.dataset.tab) history.replaceState(null, '', '#' + t.dataset.tab);
    }
    list.addEventListener('click', e => { const t = e.target.closest('[role="tab"]'); if (t) select(t, false); });
    list.addEventListener('keydown', e => {
      const i = tabsEls.indexOf(document.activeElement); if (i < 0) return;
      let n = null;
      if (e.key === 'ArrowRight') n = tabsEls[(i + 1) % tabsEls.length];
      if (e.key === 'ArrowLeft') n = tabsEls[(i - 1 + tabsEls.length) % tabsEls.length];
      if (e.key === 'Home') n = tabsEls[0];
      if (e.key === 'End') n = tabsEls[tabsEls.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
    const fromHash = tabsEls.find(t => '#' + t.dataset.tab === location.hash);
    select(fromHash || tabsEls.find(t => t.getAttribute('aria-selected') === 'true') || tabsEls[0], false);
    return { select: name => { const t = tabsEls.find(x => x.dataset.tab === name); if (t) select(t, false); } };
  }

  /* Lời nhắn lỗi dễ hiểu cho nhân viên */
  function errText(e) {
    const s = e && e.status;
    if (!navigator.onLine) return 'Mất kết nối mạng. Kiểm tra wifi rồi thử lại.';
    if (s === 401) return 'Phiên đăng nhập đã hết. Hãy đăng nhập lại.';
    if (s === 403) return 'Tài khoản này không có quyền làm việc đó.';
    if (s === 409) return (e.message && !/^HTTP/.test(e.message)) ? e.message : 'Dữ liệu vừa thay đổi ở nơi khác. Tải lại rồi thử lần nữa.';
    if (s === 429) return 'Hệ thống đang bận. Đợi vài giây rồi thử lại.';
    if (s >= 500) return 'Máy chủ đang gặp sự cố. Thử lại sau ít phút.';
    return (e && e.message) ? e.message : 'Không rõ lỗi. Thử lại.';
  }

  window.STUI = Object.freeze({
    h, append, icon, art, money, num, dateTime, dateTimeFull, timeOnly, ago, minutesSince, todayVN, shiftDate, dayLabel, longDate, uuid, tableLabel,
    notice, setNotice, toast, confirm: confirmBox, armButton, busy, button, stamp, empty, copyText, autoRefresh, tabs, errText
  });
})();
