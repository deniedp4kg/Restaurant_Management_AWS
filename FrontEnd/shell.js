/* SecureTable — thanh đầu trang cho nhân viên: thương hiệu, các trang theo quyền, tự làm mới, đăng xuất. */
(() => {
  'use strict';
  const { h, icon } = window.STUI;
  const PAGES = [
    { role: 'RECEPTION', href: '/reception.html', label: 'Lễ tân', key: 'reception' },
    { role: 'KITCHEN', href: '/kitchen.html', label: 'Bếp', key: 'kitchen' },
    { role: 'INVENTORY', href: '/inventory.html', label: 'Kho', key: 'inventory' },
    { role: 'ADMIN', href: '/finance.html', label: 'Thu chi', key: 'finance' },
    { role: 'ADMIN', href: '/audit.html', label: 'Nhật ký', key: 'audit' }
  ];

  function brand(href) {
    const a = h('a', { class: 'brand', attrs: { href, 'aria-label': 'SecureTable, về trang chính' } });
    const svg = icon('i-mark');
    svg.setAttribute('viewBox', '0 0 40 40');
    svg.setAttribute('class', 'icon');
    svg.style.strokeWidth = '2.4';
    a.append(svg, h('b', { text: 'SecureTable' }));
    return a;
  }

  function mount({ page, session, refresh }) {
    const host = document.getElementById('topbar');
    const claims = session.claims || {};
    const groups = Array.isArray(claims['cognito:groups']) ? claims['cognito:groups'] : [];
    const home = window.STAuth.rolePath(claims) || '/login.html';
    const inner = h('div', { class: 'topbar-in' });
    inner.append(brand(home));

    const nav = h('nav', { class: 'nav', attrs: { 'aria-label': 'Các trang làm việc' } });
    for (const p of PAGES) {
      if (!groups.includes(p.role)) continue;
      nav.append(h('a', { attrs: { href: p.href, 'aria-current': p.key === page ? 'page' : null }, text: p.label }));
    }
    inner.append(nav);

    const tools = h('div', { class: 'topbar-tools' });
    let refreshInput = null;
    if (refresh) {
      refreshInput = h('input', { attrs: { type: 'checkbox', role: 'switch', 'aria-label': 'Tự làm mới mỗi ' + Math.round(refresh.interval / 1000) + ' giây' } });
      tools.append(h('label', { class: 'switch', attrs: { title: 'Tự tải dữ liệu mới mỗi ' + Math.round(refresh.interval / 1000) + ' giây' } }, [
        refreshInput, h('span', { class: 'track', attrs: { 'aria-hidden': 'true' } }), h('span', { class: 'switch-label', text: 'Tự làm mới ' + Math.round(refresh.interval / 1000) + 's' })
      ]));
    }
    const who = claims.email || claims['cognito:username'] || '';
    if (who) tools.append(h('span', { class: 'who', text: who, attrs: { title: who } }));
    const out = h('button', { class: 'btn btn-cream btn-sm', attrs: { type: 'button', 'data-logout': '' } }, [icon('i-logout', 'icon icon-sm'), h('span', { class: 'btn-label', text: 'Đăng xuất' })]);
    out.addEventListener('click', () => window.STAuth.logout());
    tools.append(out);
    inner.append(tools);
    host.replaceChildren(inner);
    return { refreshInput };
  }

  window.STShell = Object.freeze({ mount, brand });
})();
