// Quản lý xác thực Amazon Cognito User Pool cho SecureTable
// Khớp cấu hình infra/terraform/modules/cognito/main.tf & backend-config/rbac_decorator.py:
// - allow_admin_create_user_only = true (KHÔNG có màn SignUp)
// - mfa_configuration = "ON" (TOTP bắt buộc)
// - explicit_auth_flows = ALLOW_USER_SRP_AUTH, ALLOW_REFRESH_TOKEN_AUTH
// - Challenge: NEW_PASSWORD_REQUIRED -> MFA_SETUP -> SOFTWARE_TOKEN_MFA
// - 5 vai trò RBAC chuẩn viết hoa: ADMIN, RECEPTION, WAITER, KITCHEN, INVENTORY

import { loadAwsConfig } from '../config/awsConfig.js';

const SESSION_KEY = 'securetable_auth_session_v2';

export const ROLES = ['ADMIN', 'RECEPTION', 'WAITER', 'KITCHEN', 'INVENTORY'];

export const ROLE_META = {
  ADMIN: {
    label: 'Chủ quán / Quản trị',
    labelEn: 'Owner / Admin',
    badge: 'ADMIN',
    color: '#b45309',
    bg: '#fef3c7',
    defaultTab: 'admin-finance',
    description: 'Toàn quyền: Doanh thu, Thực đơn & Công thức, Nguyên liệu, Bàn, Security Dashboard & Audit Logs',
    descriptionEn: 'Full access: Finance reports, Menu & Recipes, Ingredients, Tables, Security SOC & Audit Logs',
  },
  RECEPTION: {
    label: 'Lễ tân / Thu ngân',
    labelEn: 'Reception / Cashier',
    badge: 'RECEPTION',
    color: '#0f766e',
    bg: '#ccfbf1',
    defaultTab: 'floor',
    description: 'Xếp bàn, mở bill, xem & in hóa đơn (?format=text), đóng bill (PAID/UNPAID/EMPTY)',
    descriptionEn: 'Assign tables, open bills, print plain-text receipts, close bills (PAID/UNPAID/EMPTY)',
  },
  WAITER: {
    label: 'Phục vụ bàn',
    labelEn: 'Waiter / Server',
    badge: 'WAITER',
    color: '#1d4ed8',
    bg: '#dbeafe',
    defaultTab: 'floor',
    description: 'Xem bàn, đặt món (tối đa 10 phần/lượt), nhận & xác nhận thông báo từ bếp (không được hủy món)',
    descriptionEn: 'View tables, submit orders (max 10 portions/request), acknowledge kitchen alerts',
  },
  KITCHEN: {
    label: 'Nhà bếp (KDS)',
    labelEn: 'Kitchen (KDS)',
    badge: 'KITCHEN',
    color: '#c2410c',
    bg: '#ffedd5',
    defaultTab: 'kitchen',
    description: 'Xem hàng đợi chế biến, bấm Đã phục vụ hoặc Từ chối món (hết nguyên liệu / khách hủy)',
    descriptionEn: 'View cooking queue, mark Served, or Reject item (ingredient out / customer request)',
  },
  INVENTORY: {
    label: 'Quản lý kho',
    labelEn: 'Inventory Keeper',
    badge: 'INVENTORY',
    color: '#4338ca',
    bg: '#e0e7ff',
    defaultTab: 'inventory',
    description: 'Xem tồn kho, lập phiếu nhập, kiểm kê định kỳ (?dry_run=true). Không tạo nguyên liệu mới',
    descriptionEn: 'View stock, log receipts, run stocktakes (?dry_run=true). Cannot create new ingredients',
  },
};

// Ánh xạ tương thích ngược nếu user Cognito còn dùng tên nhóm cũ (OWNER/MANAGER/STAFF)
const LEGACY_ROLE_MAP = {
  OWNER: 'ADMIN',
  MANAGER: 'INVENTORY',
  STAFF: 'WAITER',
};

// Chuẩn hóa cognito:groups giống parse_groups() trong backend-config/rbac_decorator.py
export function normalizeRoles(rawGroups) {
  if (!rawGroups) return [];
  let list = [];
  if (Array.isArray(rawGroups)) {
    list = rawGroups;
  } else if (typeof rawGroups === 'string') {
    const cleaned = rawGroups.trim().replace(/^\[|\]$/g, '');
    list = cleaned.split(/[,\s]+/).map((s) => s.replace(/^['"]|['"]$/g, '').trim());
  }
  const normalized = list
    .map((g) => String(g).trim())
    .map((g) => LEGACY_ROLE_MAP[g] || g)
    .filter((g) => ROLES.includes(g));
  return Array.from(new Set(normalized));
}

export function decodeJwtPayload(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

export function validateCisPasswordPolicy(password) {
  const pwd = String(password || '');
  const checks = {
    minLength: pwd.length >= 8,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[^A-Za-z0-9]/.test(pwd),
  };
  return {
    valid: Object.values(checks).every(Boolean),
    checks,
  };
}

// Danh sách tài khoản mẫu khớp 5 nhóm Cognito + bảng đối chiếu CloudTrail sub <-> username
export const DEMO_ACCOUNTS = [
  {
    username: 'chu.ba.admin',
    fullName: 'Chú Ba (Chủ Quán)',
    email: 'chuba@bepviet.vn',
    sub: 'a101f4b0-9c12-4e8b-9001-securetable01',
    role: 'ADMIN',
    groups: ['ADMIN'],
    mfaEnabled: true,
    requireNewPassword: false,
  },
  {
    username: 'lan.letan',
    fullName: 'Chị Lan (Lễ Tân)',
    email: 'lan.letan@bepviet.vn',
    sub: 'b202d8a1-3f44-4d1c-8002-securetable02',
    role: 'RECEPTION',
    groups: ['RECEPTION'],
    mfaEnabled: true,
    requireNewPassword: false,
  },
  {
    username: 'nam.phucvu',
    fullName: 'Bạn Nam (Phục Vụ)',
    email: 'nam.phucvu@bepviet.vn',
    sub: 'c303e9c2-7a55-4b2d-7003-securetable03',
    role: 'WAITER',
    groups: ['WAITER'],
    mfaEnabled: true,
    requireNewPassword: false,
  },
  {
    username: 'hung.bep',
    fullName: 'Anh Hùng (Bếp Trưởng)',
    email: 'hung.bep@bepviet.vn',
    sub: 'd404f1d3-8b66-4a3e-6004-securetable04',
    role: 'KITCHEN',
    groups: ['KITCHEN'],
    mfaEnabled: true,
    requireNewPassword: false,
  },
  {
    username: 'mai.kho',
    fullName: 'Cô Mai (Thủ Kho)',
    email: 'mai.kho@bepviet.vn',
    sub: 'e505a2e4-1c77-494f-5005-securetable05',
    role: 'INVENTORY',
    groups: ['INVENTORY'],
    mfaEnabled: true,
    requireNewPassword: false,
  },
  {
    username: 'nhanvien.moi',
    fullName: 'Minh (Nhân viên mới - Test MFA Setup)',
    email: 'minh.moi@bepviet.vn',
    sub: 'f606b3f5-2d88-4850-4006-securetable06',
    role: 'WAITER',
    groups: ['WAITER'],
    mfaEnabled: false,
    requireNewPassword: true,
  },
];

function createMockJwt(account) {
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const nowSec = Math.floor(Date.now() / 1000);
  const cfg = loadAwsConfig();
  const payload = btoa(
    unescape(
      encodeURIComponent(
        JSON.stringify({
          sub: account.sub,
          'cognito:username': account.username,
          'cognito:groups': account.groups,
          email: account.email,
          name: account.fullName,
          iss: `https://cognito-idp.${cfg.awsRegion}.amazonaws.com/${cfg.cognitoUserPoolId || 'ap-southeast-1_localDemo'}`,
          iat: nowSec,
          exp: nowSec + 3600,
          token_use: 'id',
        })
      )
    )
  );
  return `${header}.${payload}.demo_sig_${account.role.toLowerCase()}`;
}

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || !session.idToken) return null;
    if (session.expiresAt && Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function initiateCognitoLogin({ username, password, customIdToken, customAccessToken }) {
  const trimmedUser = String(username || '').trim();

  // Nếu người dùng dán ID Token JWT thật từ AWS Cognito (CLI / Amplify / Hosted UI)
  if (customIdToken && String(customIdToken).trim().split('.').length === 3) {
    const token = String(customIdToken).trim();
    const claims = decodeJwtPayload(token);
    if (!claims) {
      return { ok: false, error: 'ID Token JWT không hợp lệ.' };
    }
    if (claims.exp && claims.exp * 1000 < Date.now()) {
      return { ok: false, error: 'ID Token đã hết hạn (exp). Vui lòng lấy token mới từ Cognito.' };
    }
    const roles = normalizeRoles(claims['cognito:groups']);
    if (roles.length === 0) {
      return {
        ok: false,
        error: 'Token không chứa nhóm RBAC hợp lệ trong claim cognito:groups (ADMIN/RECEPTION/WAITER/KITCHEN/INVENTORY).',
      };
    }
    const session = {
      mode: 'COGNITO_JWT',
      username: claims['cognito:username'] || claims.email || 'cognito-user',
      fullName: claims.name || claims['cognito:username'] || 'Nhân viên AWS',
      sub: claims.sub || 'unknown-sub',
      roles,
      activeRole: roles[0],
      idToken: token,
      accessToken: customAccessToken ? String(customAccessToken).trim() : null,
      expiresAt: claims.exp ? claims.exp * 1000 : Date.now() + 3600 * 1000,
      mfaVerified: true,
      loginAt: new Date().toISOString(),
    };
    saveSession(session);
    return { ok: true, challenge: 'AUTHENTICATED', session };
  }

  if (!trimmedUser || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.' };
  }

  const matched = DEMO_ACCOUNTS.find(
    (a) => a.username.toLowerCase() === trimmedUser.toLowerCase() || a.email.toLowerCase() === trimmedUser.toLowerCase()
  );

  if (!matched) {
    return {
      ok: false,
      code: 'NotAuthorizedException',
      error: 'Sai tên đăng nhập hoặc mật khẩu (prevent_user_existence_errors = ENABLED).',
    };
  }

  if (matched.requireNewPassword) {
    return {
      ok: true,
      challenge: 'NEW_PASSWORD_REQUIRED',
      pendingAccount: matched,
    };
  }

  if (!matched.mfaEnabled) {
    return {
      ok: true,
      challenge: 'MFA_SETUP',
      pendingAccount: matched,
      totpSecret: 'JBSWY3DPEHPK3PXPSECURETABLE',
    };
  }

  return {
    ok: true,
    challenge: 'SOFTWARE_TOKEN_MFA',
    pendingAccount: matched,
  };
}

export function completeNewPasswordChallenge(pendingAccount, newPassword) {
  const check = validateCisPasswordPolicy(newPassword);
  if (!check.valid) {
    return {
      ok: false,
      error: 'Mật khẩu mới chưa đạt chuẩn CIS (tối thiểu 8 ký tự, chữ hoa, chữ thường, số và ký tự đặc biệt).',
    };
  }
  const updated = { ...pendingAccount, requireNewPassword: false };
  if (!updated.mfaEnabled) {
    return {
      ok: true,
      challenge: 'MFA_SETUP',
      pendingAccount: updated,
      totpSecret: 'JBSWY3DPEHPK3PXPSECURETABLE',
    };
  }
  return {
    ok: true,
    challenge: 'SOFTWARE_TOKEN_MFA',
    pendingAccount: updated,
  };
}

export function verifyTotpChallenge(pendingAccount, otpCode) {
  const cleanOtp = String(otpCode || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, error: 'Mã xác thực OTP phải gồm đúng 6 chữ số (vd: 123456).' };
  }
  const account = { ...pendingAccount, mfaEnabled: true };
  const idToken = createMockJwt(account);
  const session = {
    mode: 'SRP_MFA_VERIFIED',
    username: account.username,
    fullName: account.fullName,
    sub: account.sub,
    roles: account.groups,
    activeRole: account.groups[0],
    idToken,
    expiresAt: Date.now() + 8 * 3600 * 1000,
    mfaVerified: true,
    loginAt: new Date().toISOString(),
  };
  saveSession(session);
  return { ok: true, challenge: 'AUTHENTICATED', session };
}

export function quickDemoLogin(roleOrUsername) {
  const account =
    DEMO_ACCOUNTS.find((a) => a.role === roleOrUsername || a.username === roleOrUsername) || DEMO_ACCOUNTS[0];
  const idToken = createMockJwt(account);
  const session = {
    mode: 'DEMO_SRP_MFA',
    username: account.username,
    fullName: account.fullName,
    sub: account.sub,
    roles: account.groups,
    activeRole: account.groups[0],
    idToken,
    expiresAt: Date.now() + 8 * 3600 * 1000,
    mfaVerified: true,
    loginAt: new Date().toISOString(),
  };
  saveSession(session);
  return session;
}

export async function globalSignOut(session = getSavedSession()) {
  try {
    const cfg = loadAwsConfig();
    if (session?.accessToken && cfg.awsRegion) {
      await fetch(`https://cognito-idp.${cfg.awsRegion}.amazonaws.com/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-amz-json-1.1',
          'X-Amz-Target': 'AWSCognitoIdentityProviderService.GlobalSignOut',
        },
        body: JSON.stringify({ AccessToken: session.accessToken }),
      });
    }
  } catch {
    // Luôn xóa session cục bộ ngay cả khi offline
  } finally {
    clearSession();
  }
}
