import React, { useState } from 'react';
import {
  DEMO_ACCOUNTS,
  ROLE_META,
  initiateCognitoLogin,
  completeNewPasswordChallenge,
  verifyTotpChallenge,
  quickDemoLogin,
  validateCisPasswordPolicy,
} from '../services/cognitoAuth.js';
import {
  loadAwsConfig,
  saveAwsConfig,
  parseDeployedEnvText,
  isLiveAwsConfigured,
} from '../config/awsConfig.js';
import { TEXT } from '../i18n.js';

export default function LoginPage({ lang = 'vi', onToggleLang, onLoginSuccess, showToast }) {
  const t = TEXT[lang] || TEXT.vi;
  const isEn = lang === 'en';

  const [step, setStep] = useState('CREDENTIALS'); // CREDENTIALS | NEW_PASSWORD_REQUIRED | MFA_SETUP | SOFTWARE_TOKEN_MFA
  const [username, setUsername] = useState('chu.ba.admin');
  const [password, setPassword] = useState('SecureTable@2026');
  const [newPassword, setNewPassword] = useState('');
  const [otpCode, setOtpCode] = useState('123456');
  const [customToken, setCustomToken] = useState('');
  const [pendingAccount, setPendingAccount] = useState(null);
  const [totpSecret, setTotpSecret] = useState('JBSWY3DPEHPK3PXPSECURETABLE');
  const [errorMsg, setErrorMsg] = useState('');
  const [showAwsConfig, setShowAwsConfig] = useState(false);
  const [awsCfg, setAwsCfg] = useState(loadAwsConfig());
  const [rawEnvPaste, setRawEnvPaste] = useState('');

  const pwdCheck = validateCisPasswordPolicy(newPassword);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = initiateCognitoLogin({ username, password, customIdToken: customToken });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    if (res.challenge === 'AUTHENTICATED') {
      showToast(isEn ? 'Signed in with Cognito JWT!' : 'Đăng nhập bằng JWT Cognito thành công!', 'ok');
      onLoginSuccess(res.session);
      return;
    }
    setPendingAccount(res.pendingAccount);
    if (res.totpSecret) setTotpSecret(res.totpSecret);
    setStep(res.challenge);
  };

  const handleNewPasswordSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = completeNewPasswordChallenge(pendingAccount, newPassword);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setPendingAccount(res.pendingAccount);
    if (res.totpSecret) setTotpSecret(res.totpSecret);
    setStep(res.challenge);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = verifyTotpChallenge(pendingAccount, otpCode);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    showToast(`${isEn ? 'Welcome' : 'Chào mừng'} ${res.session.fullName} (MFA Verified)`, 'ok');
    onLoginSuccess(res.session);
  };

  const handleSaveAwsConfig = (e) => {
    e.preventDefault();
    const saved = saveAwsConfig(awsCfg);
    setAwsCfg(saved);
    showToast(isEn ? 'Saved AWS Cognito & API Gateway settings.' : 'Đã lưu thông số AWS Cognito & API Gateway.', 'info');
    setShowAwsConfig(false);
  };

  const handleParseEnvPaste = () => {
    try {
      const parsed = parseDeployedEnvText(rawEnvPaste);
      if (!parsed) return;
      setAwsCfg((prev) => ({ ...prev, ...parsed }));
      setRawEnvPaste('');
      showToast(isEn ? 'Imported deployed_env values!' : 'Đã nạp thông số từ deployed_env!', 'ok');
    } catch {
      showToast(isEn ? 'Invalid JSON or .env format.' : 'Định dạng JSON hoặc .env không hợp lệ.', 'err');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '56px 20px 20px' }}>
      <div style={{ maxWidth: 1000, width: '100%' }} className="grid-2">
        {/* Cột trái: Form đăng nhập chuẩn Cognito SRP + MFA */}
        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="brand-logo">🍲</div>
              <div>
                <h1 style={{ margin: 0, fontSize: 21 }}>{t.loginTitle}</h1>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 12.5 }}>{t.loginSub}</p>
              </div>
            </div>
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
          </div>

          <div
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: 10,
              padding: '10px 12px',
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            {t.loginPolicy}
          </div>

          {errorMsg && (
            <div
              style={{
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                padding: '10px 12px',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {errorMsg}
            </div>
          )}

          {step === 'CREDENTIALS' && (
            <form onSubmit={handleLoginSubmit}>
              <div className="field">
                <label>{t.usernameLabel}</label>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="chu.ba.admin / lan.letan"
                />
              </div>
              <div className="field">
                <label>{t.passwordLabel}</label>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <details style={{ marginBottom: 14, fontSize: 13, color: 'var(--text-muted)' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{t.pasteJwtLabel}</summary>
                <textarea
                  className="textarea"
                  rows={3}
                  style={{ marginTop: 8, fontSize: 12 }}
                  placeholder="eyJraWQiOi..."
                  value={customToken}
                  onChange={(e) => setCustomToken(e.target.value)}
                />
              </details>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {t.loginBtn}
              </button>
            </form>
          )}

          {step === 'NEW_PASSWORD_REQUIRED' && (
            <form onSubmit={handleNewPasswordSubmit}>
              <h3 style={{ marginTop: 0 }}>
                {isEn ? 'Set Initial Password (NEW_PASSWORD_REQUIRED)' : 'Đổi mật khẩu lần đầu (NEW_PASSWORD_REQUIRED)'}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                {isEn ? 'Account ' : 'Tài khoản '}
                <strong>{pendingAccount?.username}</strong>
                {isEn ? ' must set a CIS-compliant password before MFA setup.' : ' vừa được Admin tạo mới. Đặt mật khẩu đạt chuẩn CIS trước khi cài MFA.'}
              </p>
              <div className="field">
                <label>{isEn ? 'New Password' : 'Mật khẩu mới'}</label>
                <input
                  type="password"
                  className="input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <ul style={{ fontSize: 13, paddingLeft: 18, margin: '0 0 14px 0' }}>
                <li style={{ color: pwdCheck.checks.minLength ? 'var(--success)' : 'var(--text-muted)' }}>
                  {isEn ? 'At least 8 characters' : 'Ít nhất 8 ký tự'}
                </li>
                <li style={{ color: pwdCheck.checks.hasUpper ? 'var(--success)' : 'var(--text-muted)' }}>
                  {isEn ? 'Uppercase letter (A-Z)' : 'Có chữ IN HOA'}
                </li>
                <li style={{ color: pwdCheck.checks.hasLower ? 'var(--success)' : 'var(--text-muted)' }}>
                  {isEn ? 'Lowercase letter (a-z)' : 'Có chữ thường'}
                </li>
                <li style={{ color: pwdCheck.checks.hasNumber ? 'var(--success)' : 'var(--text-muted)' }}>
                  {isEn ? 'Number (0-9)' : 'Có chữ số (0-9)'}
                </li>
                <li style={{ color: pwdCheck.checks.hasSymbol ? 'var(--success)' : 'var(--text-muted)' }}>
                  {isEn ? 'Special symbol (@, #, !...)' : 'Có ký tự đặc biệt (@, #, !...)'}
                </li>
              </ul>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setStep('CREDENTIALS')}>
                  {isEn ? 'Back' : 'Quay lại'}
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {isEn ? 'Save & Continue to MFA Setup' : 'Lưu mật khẩu & Tiếp tục cài MFA'}
                </button>
              </div>
            </form>
          )}

          {(step === 'MFA_SETUP' || step === 'SOFTWARE_TOKEN_MFA') && (
            <form onSubmit={handleVerifyOtp}>
              <h3 style={{ marginTop: 0 }}>
                {step === 'MFA_SETUP'
                  ? isEn ? 'Enable 2FA Authenticator (MFA_SETUP)' : 'Kích hoạt Bảo mật 2 lớp (MFA_SETUP)'
                  : isEn ? 'Enter Google Authenticator Code' : 'Nhập mã xác thực Google Authenticator'}
              </h3>
              {step === 'MFA_SETUP' && (
                <div style={{ background: '#f8fafc', border: '1px dashed #94a3b8', borderRadius: 10, padding: 12, marginBottom: 14, fontSize: 13 }}>
                  <div>{isEn ? 'Add TOTP secret in Authenticator (AssociateSoftwareToken):' : 'Nhập khóa bí mật vào ứng dụng Authenticator (AssociateSoftwareToken):'}</div>
                  <div className="code-block" style={{ marginTop: 8 }}>
                    otpauth://totp/SecureTable:{pendingAccount?.username}?secret={totpSecret}&issuer=SecureTableAWS
                  </div>
                </div>
              )}
              <div className="field">
                <label>{isEn ? '6-digit OTP code (demo: any 6 digits, e.g. 123456)' : 'Mã OTP 6 chữ số (Demo nhập 6 số bất kỳ, vd: 123456)'}</label>
                <input
                  className="input"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  style={{ letterSpacing: 6, fontSize: 20, fontWeight: 700, textAlign: 'center' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setStep('CREDENTIALS')}>
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button type="submit" className="btn btn-success" style={{ flex: 1 }}>
                  {isEn ? 'Verify OTP & Enter System' : 'Xác nhận OTP & Vào hệ thống'}
                </button>
              </div>
            </form>
          )}

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <span>
              {isEn ? 'Mode:' : 'Chế độ:'}{' '}
              <strong>{isLiveAwsConfigured(awsCfg) ? 'AWS Cloud Live' : isEn ? 'Local Sandbox Demo' : 'Sandbox Demo (Dữ liệu mẫu)'}</strong>
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setShowAwsConfig(!showAwsConfig)}>
              ⚙️ {isEn ? 'AWS Config (.env)' : 'Cấu hình AWS (.env)'}
            </button>
          </div>

          {showAwsConfig && (
            <form onSubmit={handleSaveAwsConfig} style={{ marginTop: 12, padding: 12, background: 'var(--surface-alt)', borderRadius: 10 }}>
              <div className="field">
                <label>{isEn ? 'Quick Paste deployed_env.json or deployed_env.env' : 'Dán nhanh nội dung deployed_env.json hoặc deployed_env.env'}</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <textarea
                    className="textarea"
                    rows={2}
                    style={{ fontSize: 12 }}
                    placeholder='{"api_gateway_url": "https://...", ...} hoặc VITE_API_GATEWAY_URL=...'
                    value={rawEnvPaste}
                    onChange={(e) => setRawEnvPaste(e.target.value)}
                  />
                  <button type="button" className="btn btn-sm" onClick={handleParseEnvPaste}>
                    {isEn ? 'Import' : 'Nạp'}
                  </button>
                </div>
              </div>
              <div className="field">
                <label>VITE_API_GATEWAY_URL</label>
                <input
                  className="input"
                  placeholder="https://xxxx.execute-api.ap-southeast-1.amazonaws.com/dev"
                  value={awsCfg.apiGatewayUrl}
                  onChange={(e) => setAwsCfg({ ...awsCfg, apiGatewayUrl: e.target.value })}
                />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>VITE_COGNITO_USER_POOL_ID</label>
                  <input
                    className="input"
                    placeholder="ap-southeast-1_xxxxx"
                    value={awsCfg.cognitoUserPoolId}
                    onChange={(e) => setAwsCfg({ ...awsCfg, cognitoUserPoolId: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>VITE_COGNITO_CLIENT_ID</label>
                  <input
                    className="input"
                    placeholder="WebClientId"
                    value={awsCfg.cognitoClientId}
                    onChange={(e) => setAwsCfg({ ...awsCfg, cognitoClientId: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  {isEn ? 'Save Connection' : 'Lưu thông số kết nối'}
                </button>
                {isLiveAwsConfigured(awsCfg) && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const reset = saveAwsConfig({ ...awsCfg, apiGatewayUrl: '' });
                      setAwsCfg(reset);
                      showToast(isEn ? 'Switched back to Local Sandbox mode.' : 'Đã chuyển về chế độ Sandbox cục bộ.', 'info');
                    }}
                  >
                    {isEn ? 'Disconnect AWS (Use Sandbox)' : 'Ngắt AWS (Dùng Sandbox)'}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Cột phải: Chọn nhanh 5 vai trò RBAC */}
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ marginTop: 0, fontSize: 18 }}>{t.demoRolesTitle}</h2>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 0 }}>{t.demoRolesSub}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {DEMO_ACCOUNTS.filter((a) => !a.requireNewPassword).map((acc) => {
              const meta = ROLE_META[acc.role];
              return (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => {
                    const session = quickDemoLogin(acc.username);
                    showToast(`${isEn ? 'Signed in as' : 'Đã đăng nhập vai trò'} ${acc.role} (${acc.fullName})`, 'ok');
                    onLoginSuccess(session);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{acc.fullName}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {isEn ? meta.descriptionEn : meta.description}
                    </div>
                  </div>
                  <span className="badge" style={{ background: meta.bg, color: meta.color, flexShrink: 0 }}>
                    {meta.badge}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 14, padding: 12, background: '#f1f5f9', borderRadius: 10, fontSize: 13 }}>
            <strong>{isEn ? 'Test first-time Password & MFA Setup?' : 'Muốn thử luồng Đổi mật khẩu + Cài MFA lần đầu?'}</strong>
            <div style={{ marginTop: 4 }}>
              {isEn ? 'Use username ' : 'Nhập tài khoản '}
              <code>nhanvien.moi</code>
              {isEn ? ' (any password) on the left form to walk through ' : ' (mật khẩu bất kỳ) vào form bên trái để trải nghiệm '}
              <code>NEW_PASSWORD_REQUIRED → MFA_SETUP</code>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
