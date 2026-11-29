document.addEventListener('DOMContentLoaded', async () => {
  'use strict';
  try { await STAuth.finishCallback(); }
  catch (e) {
    document.getElementById('cb-title').textContent = 'Chưa đăng nhập được';
    document.getElementById('cb-wait').hidden = true;
    window.STUI.setNotice(document.getElementById('cb-error'), 'err', 'Đăng nhập bị gián đoạn', e.message + ' Hãy quay lại trang đăng nhập và thử lần nữa.');
  }
});
