import React, { useState, useEffect } from 'react';
import PublicSite from './public/PublicSite.jsx';
import App from './App.jsx';
import { getSavedLang, saveLang } from './i18n.js';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, maxWidth: 680, margin: '40px auto', background: '#fff', borderRadius: 14, border: '1px solid #fca5a5' }}>
          <h2 style={{ marginTop: 0, color: '#b91c1c' }}>⚠️ Đã xảy ra lỗi giao diện / UI Error</h2>
          <p>{String(this.state.error.message || this.state.error)}</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Tải lại trang / Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Bộ định tuyến:
//   #/        -> Trang chủ (khách)
//   #/menu    -> Thực đơn (khách)
//   #/visit   -> Thông tin ghé quán (khách)
//   #/staff   -> Cổng nhân viên + Security Dashboard (cần đăng nhập Cognito)
export default function Root() {
  const [hash, setHash] = useState(window.location.hash || '#/');
  const [lang, setLang] = useState(() => getSavedLang());

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleLang = (nextLang) => {
    setLang(nextLang);
    saveLang(nextLang);
    document.documentElement.lang = nextLang;
  };

  return (
    <AppErrorBoundary>
      {hash.startsWith('#/staff') ? (
        <App lang={lang} onToggleLang={handleToggleLang} />
      ) : (
        <PublicSite hash={hash} lang={lang} onToggleLang={handleToggleLang} />
      )}
    </AppErrorBoundary>
  );
}
