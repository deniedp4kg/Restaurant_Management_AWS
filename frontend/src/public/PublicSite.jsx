import React, { useState, useEffect } from 'react';
import { TEXT, getSavedLang, saveLang } from '../i18n.js';
import HomePage from './HomePage.jsx';
import MenuPage from './MenuPage.jsx';

// Khung trang khách hàng phong cách Haidilao Vietnam (Bỏ Chi nhánh, Khuyến mãi, Tuyển dụng):
// - Header cố định tự động chuyển từ Trong suốt (trên Hero) sang Trắng kính mờ khi cuộn trang hoặc ở trang Thực đơn.
// - Hiệu ứng gạch chân tách từ tâm ra 2 phía (Center-split underline).
export default function PublicSite({ hash, lang: propLang, onToggleLang }) {
  const [localLang, setLocalLang] = useState(getSavedLang());
  const [scrolled, setScrolled] = useState(false);

  const lang = propLang || localLang;
  const t = TEXT[lang] || TEXT.vi;
  const page = String(hash || '').startsWith('#/menu') ? 'menu' : 'home';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (hash === '#/visit') {
      setTimeout(() => document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth' }), 30);
    } else if (hash === '#/story') {
      setTimeout(() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }), 30);
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash]);

  const changeLang = (nextLang) => {
    if (onToggleLang) {
      onToggleLang(nextLang);
    } else {
      setLocalLang(nextLang);
      saveLang(nextLang);
      document.documentElement.lang = nextLang;
    }
  };

  // Trên trang Thực đơn hoặc khi đã cuộn xuống thì dùng header nền trắng chữ đen
  const headerMode = page === 'menu' || scrolled ? 'solid' : 'transparent';

  return (
    <div className="public-site">
      <header className={`hdl-header ${headerMode}`}>
        <div className="hdl-header-inner">
          <a className="hdl-logo-link" href="#/">
            <span className="hdl-logo-mark">BV</span>
            <span className="hdl-logo-text">
              <span className="hdl-logo-title">Bếp Việt Chú Ba</span>
              <span className="hdl-logo-sub">VIETNAMESE KITCHEN • SECURETABLE</span>
            </span>
          </a>

          <nav className="hdl-nav">
            <a className={`hdl-nav-link ${page === 'home' && hash !== '#/visit' && hash !== '#/story' ? 'active' : ''}`} href="#/">
              {t.navHome}
            </a>
            <a className={`hdl-nav-link ${page === 'menu' ? 'active' : ''}`} href="#/menu">
              {t.navMenu}
            </a>
            <a className={`hdl-nav-link ${hash === '#/story' ? 'active' : ''}`} href="#/story">
              {t.navStory}
            </a>
            <a className={`hdl-nav-link ${hash === '#/visit' ? 'active' : ''}`} href="#/visit">
              {t.navVisit}
            </a>
            <a className="hdl-nav-link" href="#/staff">
              🔐 {t.navStaff}
            </a>
          </nav>

          <div className="hdl-actions">
            <a className="hdl-pill-btn" href="#/visit">
              {t.btnBookTable}
            </a>
            <div className="lang-switch" role="group" aria-label="Language">
              <button type="button" className={lang === 'vi' ? 'active' : ''} onClick={() => changeLang('vi')}>
                VI
              </button>
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => changeLang('en')}>
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>{page === 'menu' ? <MenuPage lang={lang} t={t} hash={hash} /> : <HomePage lang={lang} t={t} />}</main>

      {/* Chân trang tối giản màu #171717 giống Haidilao */}
      <footer className="hdl-footer">
        <div className="hdl-footer-inner">
          <div className="hdl-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span className="hdl-logo-mark" style={{ background: '#E60012', color: '#fff' }}>BV</span>
                <strong style={{ fontSize: 20 }}>Bếp Việt Chú Ba</strong>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>{t.footerSlogan}</div>
              <div style={{ fontSize: 14, color: '#a1a1aa', lineHeight: 1.6 }}>
                <div>📍 {t.addressValue}</div>
                <div>🕙 {t.hoursValue}</div>
                <div>📞 Hotline: 090 123 4567</div>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14, color: '#fff' }}>{t.footerQuickLinks}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14.5 }}>
                <a href="#/">{t.navHome}</a>
                <a href="#/menu">{t.navMenu}</a>
                <a href="#/story">{t.navStory}</a>
                <a href="#/visit">{t.navVisit}</a>
                <a href="#/staff">🔐 {t.navStaff} & Security Dashboard</a>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14, color: '#fff' }}>{t.footerSecurityTitle}</h3>
              <p style={{ fontSize: 14, color: '#a1a1aa', lineHeight: 1.6, margin: '0 0 14px 0' }}>
                {t.footerSecurityDesc}
              </p>
              <a className="hdl-btn-red" href="#/staff" style={{ padding: '10px 20px', fontSize: 13.5 }}>
                🛡️ Mở Security Dashboard
              </a>
            </div>
          </div>

          <div style={{ paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: 13, color: '#a1a1aa' }}>
            <span>{t.footer}</span>
            <span>AWS Serverless • Cognito MFA • WAF v2 • DynamoDB</span>
          </div>
        </div>
      </footer>

      {/* Nút tròn nổi góc dưới phải (Pulsing Contact FAB giống Haidilao) */}
      <a className="hdl-fab" href="tel:0901234567" title={t.btnBookTable}>
        📞
      </a>
    </div>
  );
}
