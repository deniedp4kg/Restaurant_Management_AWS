document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { setNotice, busy } = window.STUI;
  const btn = document.getElementById('login-btn');
  const status = document.getElementById('status');

  if (!STAuth.isConfigured()) {
    btn.disabled = true;
    setNotice(status, 'warn', 'Trang chưa được cấu hình', 'Cần điền thông tin đăng nhập vào config.js rồi tải lại lên máy chủ.');
    return;
  }
  const session = STAuth.currentSession();
  const path = session && STAuth.rolePath(session.claims);
  if (path) { location.replace(path); return; }

  btn.addEventListener('click', async () => {
    busy(btn, true, 'Đang mở trang đăng nhập…');
    try { await STAuth.login(); }
    catch (e) {
      busy(btn, false, 'Đăng nhập');
      setNotice(status, 'err', 'Chưa mở được trang đăng nhập', e.message);
    }
  });
});
