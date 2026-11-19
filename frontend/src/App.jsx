import React, { useState, useCallback } from 'react';
import { getSavedSession, globalSignOut, quickDemoLogin, ROLE_META } from './services/cognitoAuth.js';
import { resetLocalDb } from './services/apiClient.js';
import { loadAwsConfig, isLiveAwsConfigured } from './config/awsConfig.js';
import { TEXT } from './i18n.js';
import LoginPage from './pages/LoginPage.jsx';
import FloorPlanPage from './pages/FloorPlanPage.jsx';
import KitchenPage from './pages/KitchenPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import FinanceAndAdminPage from './pages/FinanceAndAdminPage.jsx';
import SecurityDashboardPage from './pages/SecurityDashboardPage.jsx';

export default function App({ lang = 'vi', onToggleLang }) {
  const t = TEXT[lang] || TEXT.vi;
  const isEn = lang === 'en';

  const [session, setSession] = useState(() => getSavedSession());
  const [activeTab, setActiveTab] = useState(() => {
    const s = getSavedSession();
    return s ? ROLE_META[s.activeRole]?.defaultTab || 'floor' : 'floor';
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'ok') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && Date.now() - curr.id >= 3400 ? null : curr));
    }, 3500);
  }, []);

  const handleLoginSuccess = (newSession) => {
    setSession(newSession);
    setActiveTab(ROLE_META[newSession.activeRole]?.defaultTab || 'floor');
  };

  const handleLogout = async () => {
    await globalSignOut(session);
    setSession(null);
    showToast(isEn ? 'Signed out globally (GlobalSignOut).' : 'Đã đăng xuất toàn phiên (GlobalSignOut).', 'info');
  };

  const handleQuickSwitchRole = (role) => {
    const next = quickDemoLogin(role);
    setSession(next);
    setActiveTab(ROLE_META[next.activeRole]?.defaultTab || 'floor');
    showToast(`${isEn ? 'Switched role to' : 'Đã chuyển sang vai trò'} ${role} (${next.fullName})`, 'info');
  };

  if (!session) {
    return (
      <>
        <a href="#/" style={{ position: 'fixed', top: 14, left: 16, zIndex: 50, fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>
          {t.backToSite}
        </a>
        <LoginPage lang={lang} onToggleLang={onToggleLang} onLoginSuccess={handleLoginSuccess} showToast={showToast} />
        {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
      </>
    );
  }

  const isAdmin = session.roles.includes('ADMIN');
  const canFloor = isAdmin || session.roles.includes('RECEPTION') || session.roles.includes('WAITER');
  const canKitchen = isAdmin || session.roles.includes('KITCHEN');
  const canInventory = isAdmin || session.roles.includes('INVENTORY');

  const tabs = [
    { id: 'floor', label: t.tabFloor, show: canFloor },
    { id: 'kitchen', label: t.tabKitchen, show: canKitchen },
    { id: 'inventory', label: t.tabInventory, show: canInventory },
    { id: 'admin-finance', label: t.tabAdminFinance, show: isAdmin },
    { id: 'security', label: t.tabSecurity, show: isAdmin, isSecurity: true },
  ].filter((tab) => tab.show);

  const currentTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : tabs[0]?.id;
  const roleMeta = ROLE_META[session.activeRole] || ROLE_META.WAITER;
  const awsCfg = loadAwsConfig();

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand-box" href="#/" style={{ textDecoration: 'none', color: 'inherit' }} title={t.backToSite}>
          <div className="brand-logo">🍲</div>
          <div>
            <h1 className="brand-title">{t.loginTitle}</h1>
            <p className="brand-sub">
              SecureTable AWS • {isLiveAwsConfigured(awsCfg) ? 'AWS Live Mode' : 'Local Sandbox Mode'} • MFA Verified
            </p>
          </div>
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <a href="#/" className="btn btn-sm" style={{ textDecoration: 'none' }}>
            {t.customerSiteBtn}
          </a>

          {onToggleLang && (
            <div className="lang-switch" role="group" aria-label="Language">
              <button type="button" className={lang === 'vi' ? 'active' : ''} onClick={() => onToggleLang('vi')}>
                VI
              </button>
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => onToggleLang('en')}>
                EN
              </button>
            </div>
          )}

          <select
            aria-label="Demo RBAC Role"
            className="select"
            style={{ width: 'auto', padding: '7px 12px', fontSize: 13 }}
            value={session.activeRole}
            onChange={(e) => handleQuickSwitchRole(e.target.value)}
          >
            <option value="ADMIN">Role: ADMIN</option>
            <option value="RECEPTION">Role: RECEPTION</option>
            <option value="WAITER">Role: WAITER</option>
            <option value="KITCHEN">Role: KITCHEN</option>
            <option value="INVENTORY">Role: INVENTORY</option>
          </select>

          <span className="badge" style={{ background: roleMeta.bg, color: roleMeta.color, padding: '6px 12px' }}>
            {session.fullName} ({session.activeRole})
          </span>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              resetLocalDb();
              showToast(isEn ? 'Reset demo data.' : 'Đã khôi phục dữ liệu mẫu ban đầu.', 'info');
              window.location.reload();
            }}
          >
            {t.resetDemoBtn}
          </button>

          <button type="button" className="btn btn-sm btn-danger" onClick={handleLogout}>
            {t.logoutBtn}
          </button>
        </div>
      </header>

      <nav className="nav-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`nav-tab ${currentTab === tab.id ? 'active' : ''} ${tab.isSecurity ? 'sec-tab' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main-content">
        {currentTab === 'floor' && <FloorPlanPage session={session} lang={lang} showToast={showToast} />}
        {currentTab === 'kitchen' && <KitchenPage session={session} lang={lang} showToast={showToast} />}
        {currentTab === 'inventory' && <InventoryPage session={session} lang={lang} showToast={showToast} />}
        {currentTab === 'admin-finance' && <FinanceAndAdminPage session={session} lang={lang} showToast={showToast} />}
        {currentTab === 'security' && <SecurityDashboardPage session={session} lang={lang} showToast={showToast} />}
      </main>

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}
