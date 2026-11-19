// SecureTable API Client & Stateful Business + Security Defense Engine
// Khớp 100% đặc tả backend_folder/securetable-api.md và backend-config/rbac_decorator.py:
// - Base path: /v1 (riêng /health ở root stage URL)
// - Header: Authorization: Bearer <idToken>
// - Header Idempotency-Key bắt buộc cho: POST /bills/{id}/items, serve, reject, close, receipts, counts
// - Payload tối đa 10 KB (413 PAYLOAD_TOO_LARGE)
// - Chuẩn hóa lỗi backend: { error: { code, message, details } } và { error, message }

import { loadAwsConfig, isLiveAwsConfigured } from '../config/awsConfig.js';
import { createInitialRestaurantState, getTodayVnDate, formatVnd } from '../data/mockData.js';

const STATE_STORAGE_KEY = 'securetable_state_db_v4';

// Bộ nhớ đệm ETag cho GET /v1/kitchen/queue (304 Not Modified)
let kitchenEtagCache = { etag: null, data: null };

export function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'idem-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export function loadLocalDb() {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) {
      const init = createInitialRestaurantState();
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialRestaurantState();
  }
}

export function saveLocalDb(db) {
  localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(db));
  return db;
}

export function resetLocalDb() {
  kitchenEtagCache = { etag: null, data: null };
  const init = createInitialRestaurantState();
  saveLocalDb(init);
  return init;
}

// Quét chữ ký tấn công giống AWS WAF Managed Rules (SQLi, XSS, KnownBadInputs) & giới hạn 10 KB
export function inspectPayloadForWafThreats(payloadObj) {
  const serialized = typeof payloadObj === 'string' ? payloadObj : JSON.stringify(payloadObj || {});
  const byteSize = new TextEncoder().encode(serialized).length;

  if (byteSize > 10240) {
    return {
      blocked: true,
      httpStatus: 413,
      code: 'PAYLOAD_TOO_LARGE',
      rule: 'LambdaInputSizeGuard (>10KB)',
      message: `Kích thước payload (${byteSize} bytes) vượt giới hạn 10 KB của hệ thống.`,
    };
  }

  const rules = [
    {
      name: 'AWSManagedRulesSQLiRuleSet',
      type: 'SQLI',
      regex: /('|\s)(or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+|union\s+select|;\s*drop\s+table|\$ne\b|\$gt\b|--\s*$/i,
    },
    {
      name: 'AWSManagedRulesCommonRuleSet (XSS)',
      type: 'XSS',
      regex: /<\s*script|onerror\s*=|onload\s*=|javascript:|<\s*iframe/i,
    },
    {
      name: 'AWSManagedRulesKnownBadInputsRuleSet',
      type: 'BAD_INPUT',
      regex: /\$\{jndi:|<\?php|\.\.\/\.\.\//i,
    },
  ];

  for (const r of rules) {
    if (r.regex.test(serialized)) {
      return {
        blocked: true,
        httpStatus: 403,
        code: 'WAF_FORBIDDEN',
        rule: r.name,
        attackType: r.type,
        message: `AWS WAF đã chặn request nghi ngờ tấn công (${r.name}).`,
      };
    }
  }

  return { blocked: false, byteSize };
}

export function checkRbacPermission(session, allowedRoles) {
  if (!session || !session.idToken) {
    return {
      allowed: false,
      httpStatus: 401,
      code: 'UNAUTHORIZED',
      message: 'Yêu cầu định danh không hợp lệ hoặc thiếu Token xác thực.',
    };
  }
  const userRoles = session.roles || [];
  if (userRoles.includes('ADMIN')) {
    return { allowed: true };
  }
  const match = allowedRoles.some((r) => userRoles.includes(r));
  if (!match) {
    return {
      allowed: false,
      httpStatus: 403,
      code: 'FORBIDDEN',
      message: 'Bạn không có quyền thực hiện thao tác này.',
    };
  }
  return { allowed: true };
}

function appendAudit(db, { actor, role, action, resource, status, detail, sourceIp = '115.79.42.18' }) {
  const entry = {
    event_id: 'AUD-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10),
    timestamp: new Date().toISOString(),
    actor: actor || 'anonymous',
    role: role || 'UNKNOWN',
    source_ip: sourceIp,
    action,
    resource,
    status,
    detail: detail || {},
  };
  db.auditLogs.unshift(entry);
  if (db.auditLogs.length > 200) db.auditLogs = db.auditLogs.slice(0, 200);
  return entry;
}

// Tính availability & max_portions (tối đa 10) từ công thức, tồn và giữ chỗ
export function computeMenuAvailability(db, categoryId = '', { includeRecipe = true, includeMissing = true } = {}) {
  const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
  return db.menuItems
    .filter((m) => !categoryId || m.category_id === categoryId)
    .map((m) => {
      let maxPortions = 10;
      const missing = [];
      for (const line of m.recipe || []) {
        const ing = ingMap[line.ingredient_id];
        const freeStock = ing ? Math.max(0, Number(ing.on_hand) - Number(ing.reserved || 0)) : 0;
        const canMake = line.qty > 0 ? Math.floor(freeStock / line.qty) : 10;
        if (canMake < maxPortions) maxPortions = canMake;
        if (!ing || freeStock < line.qty) {
          missing.push({
            ingredient_id: line.ingredient_id,
            name: ing ? ing.name : line.ingredient_id,
            free_stock: freeStock,
            needed: line.qty,
          });
        }
      }
      maxPortions = Math.max(0, Math.min(10, maxPortions));
      const base = {
        id: m.item_id,
        item_id: m.item_id,
        name: m.name,
        name_en: m.name_en || m.name,
        image: m.image || 'pho-bo.jpg',
        image_url: m.image ? `./images/${m.image}` : './images/pho-bo.jpg',
        category_id: m.category_id,
        price: m.price,
        tags: m.tags || [],
        description: m.description,
        description_en: m.description_en || m.description,
        availability: maxPortions > 0 ? 'AVAILABLE' : 'UNAVAILABLE',
        max_portions: maxPortions,
      };
      if (includeRecipe) base.recipe = m.recipe || [];
      if (includeMissing) base.missing_ingredients = missing;
      return base;
    });
}

export function computeIngredientStatus(ing) {
  if (Number(ing.on_hand) <= 0) return 'OUT';
  if (Number(ing.on_hand) < Number(ing.min_threshold)) return 'LOW';
  return 'IN_STOCK';
}

function buildQuery(params = {}) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v) !== '') {
      sp.set(k, String(v));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

function daysBetweenInclusive(fromStr, toStr) {
  const d1 = new Date(fromStr + 'T00:00:00Z');
  const d2 = new Date(toStr + 'T00:00:00Z');
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 1;
  return Math.floor((d2 - d1) / (24 * 3600 * 1000)) + 1;
}

// Ngày kinh doanh = ngày dương lịch theo giờ Việt Nam (đặc tả §3)
export function toVnDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

export function shiftVnDate(dateStr, deltaDays) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

function listFrom(data, ...keys) {
  if (Array.isArray(data)) return data;
  for (const k of keys) {
    if (Array.isArray(data?.[k])) return data[k];
  }
  return [];
}

// -------------------------------------------------------------------------------------------------
// Chuẩn hóa dữ liệu trả về từ backend thật (tên trường có thể khác nhẹ giữa các Lambda)
// để mọi trang giao diện luôn đọc cùng một cấu trúc, tránh màn hình trắng khi thiếu trường.
// -------------------------------------------------------------------------------------------------
export function normalizeMenuItem(m = {}) {
  const id = m.item_id || m.id || m.dish_id;
  return {
    ...m,
    id,
    item_id: id,
    name_en: m.name_en || m.name,
    description: m.description || '',
    image_url: m.image_url || (m.image ? `./images/${m.image}` : ''),
    max_portions: Number(m.max_portions ?? 0),
    availability: m.availability || (Number(m.max_portions) > 0 ? 'AVAILABLE' : 'UNAVAILABLE'),
  };
}

export function normalizeBillItem(i = {}) {
  return {
    ...i,
    item_id: i.item_id || i.id,
    dish_name: i.dish_name || i.dish || i.name || i.dish_id,
    price: Number(i.price ?? i.unit_price ?? 0),
  };
}

export function normalizeBill(b) {
  if (!b) return null;
  const items = (b.items || []).map(normalizeBillItem);
  const servedTotal = items.filter((i) => i.status === 'SERVED').reduce((s, i) => s + i.price, 0);
  return {
    ...b,
    items,
    table_name: b.table_name || b.table || b.table_id,
    total: b.total !== undefined && b.total !== null ? Number(b.total) : servedTotal,
  };
}

export function normalizeQueueItem(i = {}) {
  return {
    ...normalizeBillItem(i),
    table_name: i.table_name || i.table || i.table_id,
    created_at: i.created_at || i.ordered_at || i.timestamp,
  };
}

export function normalizeIngredient(i = {}) {
  const ing = {
    ...i,
    on_hand: Number(i.on_hand ?? i.stock ?? i.qty_on_hand ?? 0),
    reserved: Number(i.reserved ?? i.reserved_qty ?? 0),
    min_threshold: Number(i.min_threshold ?? 0),
    unit_price: Number(i.unit_price ?? i.last_unit_price ?? i.last_price ?? 0),
    pack_units: i.pack_units || [],
  };
  ing.status = i.status || computeIngredientStatus(ing);
  return ing;
}

export function normalizeAlert(a = {}) {
  const dish = a.dish_name || a.dish || '';
  const table = a.table_name || a.table || a.table_id || '';
  let message = a.message;
  if (!message) {
    if (a.type === 'ITEM_REJECTED') {
      message = `${dish} (${table}) — ${a.reason === 'INGREDIENT_OUT' ? 'Hết nguyên liệu / Out of ingredient' : 'Khách hủy / Customer cancelled'}`;
    } else {
      message = `${dish} (${table}) — Đã nấu xong / Ready to serve`;
    }
  }
  return { ...a, dish_name: dish, table_name: table, message };
}

export function normalizeFinanceDaily(d = {}) {
  const unpaid = d.unpaid_bills;
  const unpaidObj =
    unpaid && typeof unpaid === 'object'
      ? { count: Number(unpaid.count ?? 0), value_vnd: Number(unpaid.value_vnd ?? unpaid.value ?? unpaid.total ?? 0) }
      : { count: Number(unpaid ?? 0), value_vnd: Number(d.unpaid_value ?? 0) };
  const loss = d.loss;
  const lossVnd = Number(
    d.loss_vnd ?? (loss && typeof loss === 'object' ? loss.vnd ?? loss.total_vnd ?? loss.amount_vnd ?? loss.amount ?? 0 : loss ?? 0)
  );
  return {
    ...d,
    closed_bills: Number(d.closed_bills ?? 0),
    unpaid_bills: unpaidObj,
    empty_bills_closed: Number(d.empty_bills_closed ?? 0),
    items_cancelled_by_customer: Number(d.items_cancelled_by_customer ?? 0),
    revenue: Number(d.revenue ?? 0),
    ingredient_spend: Number(d.ingredient_spend ?? 0),
    profit: Number(d.profit ?? Number(d.revenue ?? 0) - Number(d.ingredient_spend ?? 0)),
    loss_vnd: lossVnd,
    low_or_out_ingredients: d.low_or_out_ingredients || d.below_threshold || [],
    last_stock_count: d.last_stock_count || null,
  };
}

export function normalizeAuditLog(l = {}) {
  return {
    ...l,
    event_id: l.event_id || l.id || l.audit_id || `${l.timestamp || ''}-${l.action || ''}`,
    timestamp: l.timestamp || l.created_at || l.time,
    actor: l.actor || l.user || l.username || 'unknown',
    role: l.role || (Array.isArray(l.roles) ? l.roles[0] : '') || '—',
    action: l.action || l.event || '',
    resource: l.resource || l.target || '',
    status: l.status || l.result || 'SUCCESS',
    source_ip: l.source_ip || l.ip || '',
  };
}

// Smoke test tới API Gateway /health (không có /v1 theo terraform/modules/apigateway/main.tf)
export async function checkApiHealth() {
  const cfg = loadAwsConfig();
  if (isLiveAwsConfigured(cfg)) {
    const start = performance.now();
    const res = await fetch(`${cfg.apiGatewayUrl}/health`, { method: 'GET' });
    const latency = Math.round(performance.now() - start);
    const data = await res.json();
    return { live: true, status: res.status, latencyMs: latency, payload: data, url: `${cfg.apiGatewayUrl}/health` };
  }
  return {
    live: false,
    status: 200,
    latencyMs: 24,
    payload: { status: 'healthy', service: 'SecureTable API (Local Sandbox)', env: 'dev' },
    url: 'local://apigateway/dev/health',
  };
}

// Gọi AWS API Gateway /v1/* khi VITE_API_GATEWAY_URL đã cấu hình.
// Không bao giờ nuốt lỗi 4xx/5xx để rơi về dữ liệu giả!
async function liveFetch(method, path, { session, body, idempotencyKey, extraHeaders = {}, expectText = false } = {}) {
  const cfg = loadAwsConfig();
  const headers = { ...extraHeaders };
  if (!expectText) headers['Content-Type'] = 'application/json';
  if (session?.idToken) headers.Authorization = `Bearer ${session.idToken}`;
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  if (body !== undefined) {
    const serialized = JSON.stringify(body);
    const bytes = new TextEncoder().encode(serialized).length;
    if (bytes > 10240) {
      const err = new Error(`413 PAYLOAD_TOO_LARGE: Payload (${bytes} bytes) vượt giới hạn 10 KB.`);
      err.status = 413;
      err.code = 'PAYLOAD_TOO_LARGE';
      throw err;
    }
  }

  const res = await fetch(`${cfg.apiGatewayUrl}/v1${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 304) {
    return { notModified: true, etag: res.headers.get('ETag') };
  }

  const text = await res.text();
  if (expectText && res.ok) {
    return { text };
  }

  let json = null;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text };
  }

  if (!res.ok) {
    const errObj = json?.error;
    const code = (typeof errObj === 'object' ? errObj?.code : errObj) || 'API_ERROR';
    const msg =
      (typeof errObj === 'object' ? errObj?.message : null) ||
      json?.message ||
      `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.code = code;
    err.details = typeof errObj === 'object' ? errObj?.details : json;
    throw err;
  }

  return { data: json, etag: res.headers.get('ETag') };
}

// =================================================================================================
// API CLIENT ĐỒNG BỘ 100% VỚI backend_folder/securetable-api.md
// =================================================================================================

export const api = {
  _guardWrite(db, session, allowedRoles, payload, actionLabel, resourceLabel) {
    const rbac = checkRbacPermission(session, allowedRoles);
    if (!rbac.allowed) {
      if (rbac.httpStatus === 403) {
        db.securityMetrics.rbacDeniedCount += 1;
        appendAudit(db, {
          actor: session?.username,
          role: (session?.roles || [])[0],
          action: 'RBAC_DENIED',
          resource: resourceLabel,
          status: 'DENIED',
          detail: {
            event: 'RBAC_DENIED',
            required_roles: allowedRoles,
            user_groups: session?.roles || [],
            attempted: actionLabel,
          },
        });
        saveLocalDb(db);
      }
      const err = new Error(rbac.message);
      err.status = rbac.httpStatus;
      err.code = rbac.code;
      throw err;
    }

    const threat = inspectPayloadForWafThreats(payload);
    if (threat.blocked && db.securitySettings.wafEnabled) {
      db.securityMetrics.wafBlockedCount += 1;
      if (threat.attackType === 'SQLI') db.securityMetrics.sqliBlockedCount += 1;
      if (threat.attackType === 'XSS') db.securityMetrics.xssBlockedCount += 1;
      if (threat.attackType === 'BAD_INPUT') db.securityMetrics.badInputsBlockedCount += 1;
      db.securityMetrics.lastAttackAt = new Date().toISOString();
      appendAudit(db, {
        actor: session?.username,
        role: (session?.roles || [])[0],
        action: `WAF_BLOCK_${threat.attackType || 'PAYLOAD'}`,
        resource: resourceLabel,
        status: 'BLOCKED',
        detail: { rule: threat.rule, http_status: threat.httpStatus },
      });
      saveLocalDb(db);
      const err = new Error(threat.message);
      err.status = threat.httpStatus;
      err.code = threat.code;
      throw err;
    }
  },

  // ---------- 4.1 Function `menu` ----------
  async getCategories(session) {
    const rbac = checkRbacPermission(session, ['WAITER', 'KITCHEN']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', '/categories', { session });
      return Array.isArray(res.data) ? res.data : res.data?.categories || [];
    }
    return loadLocalDb().categories;
  },

  async createCategory(session, { name }) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { name }, 'CREATE_CATEGORY', 'POST /v1/categories');
    const cleanName = String(name || '').trim();
    if (!cleanName) throw Object.assign(new Error('400 VALIDATION_ERROR: Tên loại món không được trống.'), { status: 400 });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', '/categories', { session, body: { name: cleanName } });
      return res.data;
    }

    const cat = { category_id: 'CAT_' + Date.now().toString(36).toUpperCase(), name: cleanName };
    db.categories.push(cat);
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'CREATE_CATEGORY', resource: cat.category_id, status: 'SUCCESS', detail: cat });
    saveLocalDb(db);
    return cat;
  },

  async updateCategory(session, categoryId, { name }) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { name }, 'UPDATE_CATEGORY', `PUT /v1/categories/${categoryId}`);
    const cleanName = String(name || '').trim();
    if (!cleanName) throw Object.assign(new Error('400 VALIDATION_ERROR: Tên loại món không được trống.'), { status: 400 });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('PUT', `/categories/${categoryId}`, { session, body: { name: cleanName } });
      return res.data;
    }

    const cat = db.categories.find((c) => c.category_id === categoryId);
    if (!cat) throw Object.assign(new Error('Không tìm thấy loại món.'), { status: 404 });
    const oldName = cat.name;
    cat.name = cleanName;
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'UPDATE_CATEGORY', resource: categoryId, status: 'SUCCESS', detail: { old_value: oldName, new_value: cleanName } });
    saveLocalDb(db);
    return cat;
  },

  async deleteCategory(session, categoryId) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { categoryId }, 'DELETE_CATEGORY', `DELETE /v1/categories/${categoryId}`);

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('DELETE', `/categories/${categoryId}`, { session });
      return res.data;
    }

    const inUse = db.menuItems.some((m) => m.category_id === categoryId);
    if (inUse) {
      throw Object.assign(
        new Error('409 CATEGORY_IN_USE: Không thể xóa loại món đang còn món ăn thuộc loại này.'),
        { status: 409, code: 'CATEGORY_IN_USE' }
      );
    }
    db.categories = db.categories.filter((c) => c.category_id !== categoryId);
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'DELETE_CATEGORY', resource: categoryId, status: 'SUCCESS', detail: {} });
    saveLocalDb(db);
    return { ok: true };
  },

  async getMenu(session, categoryId = '') {
    const rbac = checkRbacPermission(session, ['WAITER', 'KITCHEN']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    const isKitchenOrAdmin = session.roles.includes('ADMIN') || session.roles.includes('KITCHEN');

    if (isLiveAwsConfigured()) {
      const [catsRes, menuRes] = await Promise.all([
        liveFetch('GET', '/categories', { session }),
        liveFetch('GET', `/menu${buildQuery({ category_id: categoryId })}`, { session }),
      ]);
      return {
        categories: listFrom(catsRes.data, 'categories', 'items'),
        items: listFrom(menuRes.data, 'items', 'menu', 'dishes').map(normalizeMenuItem),
      };
    }

    const db = loadLocalDb();
    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    const items = computeMenuAvailability(db, categoryId, {
      includeRecipe: isKitchenOrAdmin,
      includeMissing: isKitchenOrAdmin,
    }).map((m) =>
      m.recipe
        ? {
            ...m,
            recipe: m.recipe.map((r) => ({
              ...r,
              name: ingMap[r.ingredient_id]?.name || r.ingredient_id,
              unit: ingMap[r.ingredient_id]?.base_unit || '',
            })),
          }
        : m
    );
    return { categories: db.categories, items };
  },

  async getMenuDetail(session, dishId) {
    const rbac = checkRbacPermission(session, ['WAITER', 'KITCHEN']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/menu/${dishId}`, { session });
      return normalizeMenuItem(res.data?.item || res.data?.dish || res.data);
    }

    const { items } = await this.getMenu(session, '');
    const found = items.find((d) => d.item_id === dishId);
    if (!found) throw Object.assign(new Error('Không tìm thấy món ăn.'), { status: 404 });
    return found;
  },

  async createMenuItem(session, payload) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], payload, 'CREATE_MENU_ITEM', 'POST /v1/menu');

    const body = {
      name: String(payload.name || '').trim(),
      category_id: payload.category_id,
      price: Math.round(Number(payload.price) || 0),
      description: String(payload.description || '').trim(),
      image_key: payload.image_key || undefined,
      recipe: (payload.recipe || []).map((r) => ({ ingredient_id: r.ingredient_id, qty: Number(r.qty) })),
    };

    if (!body.name || body.price <= 0 || body.recipe.some((r) => !r.ingredient_id || !(r.qty > 0))) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Tên món, giá bán và định lượng công thức phải hợp lệ (> 0).'), { status: 400 });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', '/menu', { session, body });
      return res.data;
    }

    const itemId = 'dish-' + Date.now().toString(36).slice(-5);
    const newItem = {
      item_id: itemId,
      name: body.name,
      category_id: body.category_id || db.categories[0]?.category_id,
      price: body.price,
      description: body.description,
      recipe: body.recipe,
    };
    db.menuItems.push(newItem);
    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'CREATE_MENU_ITEM',
      resource: itemId,
      status: 'SUCCESS',
      detail: { name: newItem.name, price: newItem.price, recipe: newItem.recipe },
    });
    saveLocalDb(db);
    return newItem;
  },

  async updateMenuItem(session, dishId, payload) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], payload, 'UPDATE_MENU_ITEM', `PUT /v1/menu/${dishId}`);

    const body = {
      name: String(payload.name || '').trim(),
      category_id: payload.category_id,
      price: Math.round(Number(payload.price) || 0),
      description: String(payload.description || '').trim(),
      image_key: payload.image_key || undefined,
      recipe: (payload.recipe || []).map((r) => ({ ingredient_id: r.ingredient_id, qty: Number(r.qty) })),
    };

    if (!body.name || body.price <= 0 || body.recipe.some((r) => !r.ingredient_id || !(r.qty > 0))) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Tên món, giá bán và định lượng công thức phải hợp lệ (> 0).'), { status: 400 });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('PUT', `/menu/${dishId}`, { session, body });
      return res.data;
    }

    const dish = db.menuItems.find((m) => m.item_id === dishId);
    if (!dish) throw Object.assign(new Error('Không tìm thấy món ăn.'), { status: 404 });
    const oldSnap = { name: dish.name, price: dish.price, recipe: dish.recipe };
    dish.name = body.name || dish.name;
    dish.category_id = body.category_id || dish.category_id;
    dish.price = body.price > 0 ? body.price : dish.price;
    dish.description = body.description;
    dish.recipe = body.recipe;
    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'UPDATE_MENU_ITEM',
      resource: dishId,
      status: 'SUCCESS',
      detail: { old_value: oldSnap, new_value: { name: dish.name, price: dish.price, recipe: dish.recipe } },
    });
    saveLocalDb(db);
    return dish;
  },

  async deleteMenuItem(session, dishId) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { dishId }, 'DELETE_MENU_ITEM', `DELETE /v1/menu/${dishId}`);

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('DELETE', `/menu/${dishId}`, { session });
      return res.data;
    }

    db.menuItems = db.menuItems.filter((m) => m.item_id !== dishId);
    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'DELETE_MENU_ITEM',
      resource: dishId,
      status: 'SUCCESS',
      detail: { note: 'Bill cũ giữ bản sao giá & công thức' },
    });
    saveLocalDb(db);
    return { ok: true };
  },

  async requestDishImageUploadUrl(session, dishId, { content_type, size }) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { content_type, size }, 'IMAGE_UPLOAD_URL', `POST /v1/menu/${dishId}/image-upload-url`);
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(content_type)) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP.'), { status: 400 });
    }
    if (Number(size) <= 0 || Number(size) > 5 * 1024 * 1024) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Dung lượng ảnh tối đa 5 MB.'), { status: 400 });
    }
    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/menu/${dishId}/image-upload-url`, { session, body: { content_type, size } });
      return res.data;
    }
    return {
      upload_url: `https://securetable-assets-dev.s3.ap-southeast-1.amazonaws.com/menu/${dishId}?X-Amz-Expires=300`,
      image_key: `menu/${dishId}.${content_type.split('/')[1]}`,
      expires_in: 300,
    };
  },

  // ---------- 4.2 Function `orders` ----------
  async getTables(session) {
    const rbac = checkRbacPermission(session, ['RECEPTION', 'WAITER']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const [tablesRes, openBillsRes] = await Promise.all([
        liveFetch('GET', '/tables', { session }),
        liveFetch('GET', '/bills?status=OPEN', { session }),
      ]);
      const tbls = listFrom(tablesRes.data, 'tables', 'items');
      const openBills = listFrom(openBillsRes.data, 'bills', 'items').map(normalizeBill);
      const billById = Object.fromEntries(openBills.map((b) => [b.bill_id, b]));
      return tbls.map((t) => {
        const bill = t.bill_id ? billById[t.bill_id] || null : null;
        const items = bill?.items || [];
        return {
          ...t,
          bill,
          guest_count: t.guest_count || bill?.guest_count || 0,
          served_total: items.filter((i) => i.status === 'SERVED').reduce((s, i) => s + Number(i.price || 0), 0),
          ordered_count: items.filter((i) => i.status === 'ORDERED').length,
          served_count: items.filter((i) => i.status === 'SERVED').length,
          flags: t.flags || { has_rejected: false, has_served: false },
        };
      });
    }

    const db = loadLocalDb();
    const tenMinsMs = 10 * 60 * 1000;
    const now = Date.now();
    return db.tables.map((t) => {
      const rawBill = t.bill_id ? db.bills.find((b) => b.bill_id === t.bill_id) : null;
      const bill = normalizeBill(rawBill);
      const items = bill ? bill.items : [];
      const tableAlerts = db.alerts.filter((a) => {
        if (a.acked || a.bill_id !== t.bill_id) return false;
        if (a.type === 'ITEM_SERVED' && now - new Date(a.created_at).getTime() > tenMinsMs) return false;
        return true;
      });
      return {
        ...t,
        bill,
        served_total: items.filter((i) => i.status === 'SERVED').reduce((s, i) => s + i.price, 0),
        ordered_count: items.filter((i) => i.status === 'ORDERED').length,
        served_count: items.filter((i) => i.status === 'SERVED').length,
        flags: {
          has_rejected: tableAlerts.some((a) => a.type === 'ITEM_REJECTED'),
          has_served: tableAlerts.some((a) => a.type === 'ITEM_SERVED'),
        },
      };
    });
  },

  async getOpenBills(session) {
    const rbac = checkRbacPermission(session, ['RECEPTION', 'WAITER']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', '/bills?status=OPEN', { session });
      return listFrom(res.data, 'bills', 'items').map(normalizeBill);
    }
    const db = loadLocalDb();
    return db.bills.filter((b) => b.status === 'OPEN').map(normalizeBill);
  },

  async createTable(session, { name, area, seats }) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { name, area, seats }, 'CREATE_TABLE', 'POST /v1/tables');
    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', '/tables', { session, body: { name: name.trim(), area, seats: Number(seats) || 4 } });
      return res.data;
    }
    const id = 'T' + String(db.tables.length + 1).padStart(2, '0');
    const tbl = { table_id: id, name: name.trim(), area: area || 'Tầng 1', seats: Number(seats) || 4, status: 'FREE', bill_id: null, guest_count: 0 };
    db.tables.push(tbl);
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'CREATE_TABLE', resource: id, status: 'SUCCESS', detail: tbl });
    saveLocalDb(db);
    return tbl;
  },

  async updateTable(session, tableId, { name, area, seats }) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { name, area, seats }, 'UPDATE_TABLE', `PUT /v1/tables/${tableId}`);
    if (isLiveAwsConfigured()) {
      const res = await liveFetch('PUT', `/tables/${tableId}`, { session, body: { name, area, seats: Number(seats) || 4 } });
      return res.data;
    }
    const tbl = db.tables.find((t) => t.table_id === tableId);
    if (!tbl) throw Object.assign(new Error('Không tìm thấy bàn.'), { status: 404 });
    tbl.name = String(name || tbl.name).trim();
    if (area !== undefined) tbl.area = area;
    if (seats !== undefined) tbl.seats = Number(seats) || tbl.seats;
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'UPDATE_TABLE', resource: tableId, status: 'SUCCESS', detail: tbl });
    saveLocalDb(db);
    return tbl;
  },

  async deleteTable(session, tableId) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { tableId }, 'DELETE_TABLE', `DELETE /v1/tables/${tableId}`);
    if (isLiveAwsConfigured()) {
      const res = await liveFetch('DELETE', `/tables/${tableId}`, { session });
      return res.data;
    }
    const tbl = db.tables.find((t) => t.table_id === tableId);
    if (!tbl) throw Object.assign(new Error('Không tìm thấy bàn.'), { status: 404 });
    if (tbl.status === 'OCCUPIED') {
      throw Object.assign(new Error('409 STATE_CONFLICT: Không thể xóa bàn đang có khách (OCCUPIED).'), { status: 409, code: 'STATE_CONFLICT' });
    }
    db.tables = db.tables.filter((t) => t.table_id !== tableId);
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'DELETE_TABLE', resource: tableId, status: 'SUCCESS', detail: {} });
    saveLocalDb(db);
    return { ok: true };
  },

  async openBill(session, { table_id, guest_count = 2 }) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['RECEPTION'], { table_id, guest_count }, 'OPEN_BILL', 'POST /v1/bills');

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', '/bills', { session, body: { table_id, guest_count } });
      return res.data;
    }

    const table = db.tables.find((t) => t.table_id === table_id);
    if (!table) throw Object.assign(new Error('Không tìm thấy bàn.'), { status: 404 });
    if (table.status !== 'FREE') {
      throw Object.assign(new Error(`409 TABLE_NOT_FREE: ${table.name} đang có khách.`), { status: 409, code: 'TABLE_NOT_FREE' });
    }

    const billId = 'BILL-' + Date.now().toString().slice(-6);
    const nowIso = new Date().toISOString();
    const newBill = {
      bill_id: billId,
      table_id: table.table_id,
      table_name: table.name,
      status: 'OPEN',
      outcome: null,
      guest_count: Math.max(1, Number(guest_count) || 1),
      opened_at: nowIso,
      closed_at: null,
      opened_by: session.username,
      note: '',
      items: [],
    };
    table.status = 'OCCUPIED';
    table.bill_id = billId;
    table.guest_count = newBill.guest_count;
    db.bills.unshift(newBill);

    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'OPEN_BILL',
      resource: `${table.table_id}/${billId}`,
      status: 'SUCCESS',
      detail: { guest_count: newBill.guest_count },
    });
    saveLocalDb(db);
    return newBill;
  },

  async getBill(session, billId) {
    const rbac = checkRbacPermission(session, ['RECEPTION', 'WAITER']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/bills/${billId}`, { session });
      return normalizeBill(res.data?.bill || res.data);
    }
    const db = loadLocalDb();
    const bill = db.bills.find((b) => b.bill_id === billId);
    if (!bill) throw Object.assign(new Error('Không tìm thấy bill.'), { status: 404 });
    return normalizeBill(bill);
  },

  async getBillReceiptText(session, billId) {
    const rbac = checkRbacPermission(session, ['RECEPTION', 'WAITER']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/bills/${billId}?format=text`, {
        session,
        extraHeaders: { Accept: 'text/plain' },
        expectText: true,
      });
      return res.text;
    }

    const db = loadLocalDb();
    const rawBill = db.bills.find((b) => b.bill_id === billId);
    if (!rawBill) return '';
    const bill = normalizeBill(rawBill);
    const served = (bill.items || []).filter((i) => i.status === 'SERVED');
    const groupedMap = {};
    for (const it of served) {
      const key = it.line_id || it.dish_id || it.dish_name;
      if (!groupedMap[key]) {
        groupedMap[key] = { dish_name: it.dish_name, count: 0, subtotal: 0 };
      }
      groupedMap[key].count += 1;
      groupedMap[key].subtotal += Number(it.price || 0);
    }
    const grouped = Object.values(groupedMap);
    const total = served.reduce((s, i) => s + Number(i.price || 0), 0);
    return [
      '====================================',
      '     NHA HANG BEP VIET CHU BA',
      '       HOA DON TAM TINH / IN',
      '====================================',
      `Ban     : ${bill.table_name}`,
      `Ma Bill : ${bill.bill_id}`,
      `Khach   : ${bill.guest_count} nguoi`,
      '------------------------------------',
      ...(grouped.length === 0
        ? ['(Chua co mon da phuc vu)']
        : grouped.map((g) => `- ${`${g.dish_name} x${g.count}`.padEnd(24, ' ')} ${formatVnd(g.subtotal)}`)),
      '------------------------------------',
      `TONG CONG (Mon da phuc vu): ${formatVnd(total)}`,
      '====================================',
    ].join('\n');
  },

  async addBillItems(session, billId, items, idempotencyKey = generateIdempotencyKey()) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['WAITER'], { items }, 'ADD_ORDER_ITEMS', `POST /v1/bills/${billId}/items`);

    if (!Array.isArray(items) || items.length === 0) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Danh sách món đặt không hợp lệ.'), {
        status: 400,
        code: 'VALIDATION_ERROR',
      });
    }

    let totalPortions = 0;
    for (const it of items) {
      const q = Number(it.qty);
      if (!Number.isInteger(q) || q < 1 || q > 10) {
        throw Object.assign(new Error('400 VALIDATION_ERROR: Số phần mỗi dòng phải là số nguyên từ 1 đến 10.'), {
          status: 400,
          code: 'VALIDATION_ERROR',
        });
      }
      totalPortions += q;
    }

    if (totalPortions < 1 || totalPortions > 10) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Tổng số phần mỗi lần gửi bếp phải từ 1 đến 10 phần.'), {
        status: 400,
        code: 'VALIDATION_ERROR',
      });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/bills/${billId}/items`, {
        session,
        body: { items },
        idempotencyKey,
      });
      return {
        ...res.data,
        items: listFrom(res.data, 'items').map(normalizeBillItem),
      };
    }

    if (db.idempotencyCache[idempotencyKey]) {
      return db.idempotencyCache[idempotencyKey];
    }

    const bill = db.bills.find((b) => b.bill_id === billId && b.status === 'OPEN');
    if (!bill) throw Object.assign(new Error('Bill không tồn tại hoặc đã đóng.'), { status: 409, code: 'STATE_CONFLICT' });

    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    const requiredMap = {};

    for (const reqItem of items) {
      const dish = db.menuItems.find((m) => m.item_id === reqItem.dish_id);
      if (!dish) throw Object.assign(new Error('Món ăn không tồn tại.'), { status: 404, code: 'NOT_FOUND' });
      const qty = Math.max(1, Math.min(10, parseInt(reqItem.qty, 10) || 1));
      for (const r of dish.recipe || []) {
        requiredMap[r.ingredient_id] = (requiredMap[r.ingredient_id] || 0) + r.qty * qty;
      }
    }

    const missingList = [];
    for (const [ingId, needed] of Object.entries(requiredMap)) {
      const ing = ingMap[ingId];
      const free = ing ? Math.max(0, Number(ing.on_hand) - Number(ing.reserved || 0)) : 0;
      if (!ing || free < needed) {
        missingList.push({
          ingredient_id: ingId,
          name: ing ? ing.name : ingId,
          needed,
          free_stock: free,
          unit: ing?.base_unit || '',
        });
      }
    }

    if (missingList.length > 0) {
      const first = missingList[0];
      const menuSnap = computeMenuAvailability(db);
      const maxPortionsByDish = Object.fromEntries(menuSnap.map((m) => [m.item_id, m.max_portions]));
      throw Object.assign(
        new Error(
          `409 DISH_UNAVAILABLE: Không đủ nguyên liệu "${first.name}" (cần ${first.needed}${first.unit}, còn trống ${first.free_stock}${first.unit}).`
        ),
        {
          status: 409,
          code: 'DISH_UNAVAILABLE',
          details: { missing_ingredients: missingList, max_portions: maxPortionsByDish },
        }
      );
    }

    for (const [ingId, needed] of Object.entries(requiredMap)) {
      ingMap[ingId].reserved = Number(ingMap[ingId].reserved || 0) + needed;
    }

    const nowIso = new Date().toISOString();
    const createdItems = [];
    for (const reqItem of items) {
      const dish = db.menuItems.find((m) => m.item_id === reqItem.dish_id);
      const qty = Math.max(1, Math.min(10, parseInt(reqItem.qty, 10) || 1));
      const lineId = 'LINE-' + Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 90 + 10);
      for (let i = 0; i < qty; i++) {
        const portion = {
          item_id: 'ITM-' + Date.now().toString().slice(-5) + '-' + Math.floor(Math.random() * 900 + 100),
          line_id: lineId,
          dish_id: dish.item_id,
          dish_name: dish.name,
          price: dish.price,
          recipe_snapshot: JSON.parse(JSON.stringify(dish.recipe || [])),
          note: String(reqItem.note || '').trim(),
          status: 'ORDERED',
          reason: null,
          ordered_by: session.username,
          created_at: nowIso,
          updated_at: nowIso,
        };
        bill.items.push(portion);
        createdItems.push(portion);
      }
    }

    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'CREATE_ORDER_ITEMS',
      resource: billId,
      status: 'SUCCESS',
      detail: { count: createdItems.length, idempotency_key: idempotencyKey },
    });
    const result = { items: createdItems, idempotency_key: idempotencyKey };
    db.idempotencyCache[idempotencyKey] = result;
    saveLocalDb(db);
    return result;
  },

  async getKitchenQueue(session) {
    const rbac = checkRbacPermission(session, ['KITCHEN']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const headers = kitchenEtagCache.etag ? { 'If-None-Match': kitchenEtagCache.etag } : {};
      const res = await liveFetch('GET', '/kitchen/queue', { session, extraHeaders: headers });
      if (res.notModified && kitchenEtagCache.data) {
        return kitchenEtagCache.data;
      }
      const list = listFrom(res.data, 'items', 'queue').map(normalizeQueueItem);
      kitchenEtagCache = { etag: res.etag, data: list };
      return list;
    }

    const db = loadLocalDb();
    const queue = [];
    for (const bill of db.bills) {
      if (bill.status !== 'OPEN') continue;
      for (const item of bill.items) {
        if (item.status === 'ORDERED') {
          queue.push(
            normalizeQueueItem({
              ...item,
              bill_id: bill.bill_id,
              table_id: bill.table_id,
              table_name: bill.table_name,
            })
          );
        }
      }
    }
    queue.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    return queue;
  },

  async serveItem(session, billId, itemId, idempotencyKey = generateIdempotencyKey()) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['KITCHEN'], { billId, itemId }, 'SERVE_ITEM', `POST /v1/bills/${billId}/items/${itemId}/serve`);

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/bills/${billId}/items/${itemId}/serve`, {
        session,
        body: {},
        idempotencyKey,
      });
      return res.data;
    }

    if (db.idempotencyCache[idempotencyKey]) return db.idempotencyCache[idempotencyKey];

    const bill = db.bills.find((b) => b.bill_id === billId);
    const item = bill?.items.find((i) => i.item_id === itemId);
    if (!bill || !item) throw Object.assign(new Error('Không tìm thấy phần món.'), { status: 404 });
    if (item.status !== 'ORDERED') {
      throw Object.assign(new Error('409 STATE_CONFLICT: Phần món không ở trạng thái ORDERED.'), { status: 409 });
    }

    const nowIso = new Date().toISOString();
    item.status = 'SERVED';
    item.updated_at = nowIso;

    // Cho phép tồn sổ âm theo quy tắc #8 của đặc tả (món đã nấu thật)
    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    for (const r of item.recipe_snapshot || []) {
      const ing = ingMap[r.ingredient_id];
      if (ing) {
        ing.on_hand = Number(ing.on_hand) - Number(r.qty);
        ing.reserved = Math.max(0, Number(ing.reserved || 0) - Number(r.qty));
        db.movements.unshift({
          movement_id: 'MOV-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90),
          timestamp: nowIso,
          ingredient_id: ing.ingredient_id,
          ingredient_name: ing.name,
          kind: 'SERVE',
          delta_base: -Number(r.qty),
          unit: ing.base_unit,
          actor: session.username,
          note: `Phục vụ ${bill.table_name} (${bill.bill_id})`,
        });
      }
    }

    db.alerts.unshift({
      alert_id: 'ALT-' + Date.now().toString().slice(-6),
      type: 'ITEM_SERVED',
      bill_id: bill.bill_id,
      item_id: item.item_id,
      line_id: item.line_id,
      table_name: bill.table_name,
      dish_name: item.dish_name,
      message: `Món "${item.dish_name}" tại ${bill.table_name} đã nấu xong — mời bưng ra bàn.`,
      created_at: nowIso,
      acked: false,
    });

    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'SERVE_ITEM',
      resource: `${bill.bill_id}/${item.item_id}`,
      status: 'SUCCESS',
      detail: { dish: item.dish_name, table: bill.table_name },
    });

    db.idempotencyCache[idempotencyKey] = item;
    saveLocalDb(db);
    return item;
  },

  async rejectItem(session, billId, itemId, { reason, out_ingredient_ids = [], note = '' }, idempotencyKey = generateIdempotencyKey()) {
    const db = loadLocalDb();
    this._guardWrite(
      db,
      session,
      ['KITCHEN'],
      { reason, out_ingredient_ids, note },
      'REJECT_ITEM',
      `POST /v1/bills/${billId}/items/${itemId}/reject`
    );

    if (reason !== 'INGREDIENT_OUT' && reason !== 'CUSTOMER_REQUEST') {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Lý do từ chối phải là INGREDIENT_OUT hoặc CUSTOMER_REQUEST.'), {
        status: 400,
        code: 'VALIDATION_ERROR',
      });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/bills/${billId}/items/${itemId}/reject`, {
        session,
        body: {
          reason,
          out_ingredient_ids: reason === 'INGREDIENT_OUT' ? out_ingredient_ids : undefined,
          note: note ? String(note).trim() : undefined,
        },
        idempotencyKey,
      });
      return res.data;
    }

    if (db.idempotencyCache[idempotencyKey]) return db.idempotencyCache[idempotencyKey];

    const bill = db.bills.find((b) => b.bill_id === billId);
    const targetItem = bill?.items.find((i) => i.item_id === itemId);
    if (!bill || !targetItem) throw Object.assign(new Error('Không tìm thấy phần món.'), { status: 404 });
    if (targetItem.status !== 'ORDERED') {
      throw Object.assign(new Error('409 STATE_CONFLICT: Chỉ hủy được món đang ở trạng thái ORDERED.'), { status: 409, code: 'STATE_CONFLICT' });
    }

    const nowIso = new Date().toISOString();
    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    const rejectedIds = [];
    const outSummary = [];

    const releaseAndReject = (b, it, rejectReason, rejectNote) => {
      it.status = 'REJECTED';
      it.reason = rejectReason;
      it.reject_note = rejectNote;
      it.updated_at = nowIso;
      for (const r of it.recipe_snapshot || []) {
        const ing = ingMap[r.ingredient_id];
        if (ing) {
          ing.reserved = Math.max(0, Number(ing.reserved || 0) - Number(r.qty));
        }
      }
      rejectedIds.push(it.item_id);
      db.alerts.unshift({
        alert_id: 'ALT-' + Date.now().toString().slice(-5) + Math.floor(Math.random() * 90),
        type: 'ITEM_REJECTED',
        reason: rejectReason,
        bill_id: b.bill_id,
        item_id: it.item_id,
        line_id: it.line_id,
        table_name: b.table_name,
        dish_name: it.dish_name,
        message:
          rejectReason === 'INGREDIENT_OUT'
            ? `Từ chối "${it.dish_name}" (${b.table_name}): Hết nguyên liệu! ${rejectNote ? '(' + rejectNote + ')' : ''}`
            : `Đã hủy "${it.dish_name}" (${b.table_name}) theo yêu cầu khách.`,
        created_at: nowIso,
        acked: false,
      });
    };

    if (reason === 'INGREDIENT_OUT') {
      if (!out_ingredient_ids || out_ingredient_ids.length === 0) {
        throw Object.assign(new Error('400 VALIDATION_ERROR: Bắt buộc chọn ít nhất 1 nguyên liệu đã hết.'), { status: 400, code: 'VALIDATION_ERROR' });
      }
      const recipeIngIds = new Set((targetItem.recipe_snapshot || []).map((r) => r.ingredient_id));
      if (recipeIngIds.size > 0 && out_ingredient_ids.some((id) => !recipeIngIds.has(id))) {
        throw Object.assign(new Error('400 VALIDATION_ERROR: Nguyên liệu báo hết phải thuộc công thức của món ăn này.'), {
          status: 400,
          code: 'VALIDATION_ERROR',
        });
      }
      for (const ingId of out_ingredient_ids) {
        const ing = ingMap[ingId];
        if (ing) {
          const bookBefore = Math.max(0, Number(ing.on_hand));
          const lossVnd = Math.round(bookBefore * Number(ing.unit_price || 0));
          ing.on_hand = 0;
          outSummary.push({ ingredient_id: ingId, name: ing.name, book_before: bookBefore, unit: ing.base_unit, loss_vnd: lossVnd });
          db.movements.unshift({
            movement_id: 'MOV-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90),
            timestamp: nowIso,
            ingredient_id: ing.ingredient_id,
            ingredient_name: ing.name,
            kind: 'KITCHEN_OUT',
            delta_base: -bookBefore,
            unit: ing.base_unit,
            actor: session.username,
            note: `Bếp báo hết đột xuất (${note || 'không ghi chú'}) - Thất thoát ${formatVnd(lossVnd)}`,
          });
          if (lossVnd > 0) {
            db.financeLedger.unshift({
              id: 'LOSS-' + Date.now().toString().slice(-5),
              date: getTodayVnDate(),
              type: 'LOSS',
              amount: lossVnd,
              ref: ing.ingredient_id,
              note: `Thất thoát báo hết từ bếp: ${ing.name} (${bookBefore}${ing.base_unit})`,
            });
          }
          appendAudit(db, {
            actor: session.username,
            role: session.activeRole,
            action: 'INGREDIENT_MARKED_OUT',
            resource: ing.ingredient_id,
            status: 'ALERT',
            detail: { old_on_hand: bookBefore, new_on_hand: 0, loss_vnd: lossVnd, note },
          });
        }
      }

      for (const b of db.bills) {
        if (b.status !== 'OPEN') continue;
        for (const it of b.items) {
          if (it.status !== 'ORDERED') continue;
          const usesOutIng = (it.recipe_snapshot || []).some((r) => out_ingredient_ids.includes(r.ingredient_id));
          if (it.item_id === itemId || usesOutIng) {
            releaseAndReject(b, it, 'INGREDIENT_OUT', note);
          }
        }
      }
    } else {
      releaseAndReject(bill, targetItem, 'CUSTOMER_REQUEST', note);
      appendAudit(db, {
        actor: session.username,
        role: session.activeRole,
        action: 'REJECT_ITEM_CUSTOMER',
        resource: `${bill.bill_id}/${targetItem.item_id}`,
        status: 'SUCCESS',
        detail: { dish: targetItem.dish_name, note },
      });
    }

    const res = { rejected_items: rejectedIds, ingredients_out: outSummary };
    db.idempotencyCache[idempotencyKey] = res;
    saveLocalDb(db);
    return res;
  },

  async getAlerts(session, since = '') {
    const rbac = checkRbacPermission(session, ['WAITER']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/alerts${buildQuery({ since })}`, { session });
      return listFrom(res.data, 'alerts', 'items').map(normalizeAlert);
    }

    const db = loadLocalDb();
    const tenMinsMs = 10 * 60 * 1000;
    const now = Date.now();
    const sinceMs = since ? new Date(since).getTime() : 0;
    return db.alerts
      .filter((a) => {
        if (a.acked) return false;
        const createdMs = new Date(a.created_at).getTime();
        if (sinceMs && createdMs <= sinceMs) return false;
        // ITEM_SERVED tự ẩn sau 10 phút theo đặc tả §4.2
        if (a.type === 'ITEM_SERVED' && now - createdMs > tenMinsMs) return false;
        return true;
      })
      .map(normalizeAlert);
  },

  // Khớp chính xác đường dẫn POST /bills/{billId}/items/{itemId}/ack
  async ackAlert(session, billId, itemId, alertId = null) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['WAITER'], { billId, itemId }, 'ACK_ALERT', `POST /v1/bills/${billId}/items/${itemId}/ack`);

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/bills/${billId}/items/${itemId}/ack`, { session, body: {} });
      return res.data;
    }

    for (const a of db.alerts) {
      if ((alertId && a.alert_id === alertId) || (a.bill_id === billId && a.item_id === itemId)) {
        a.acked = true;
      }
    }
    saveLocalDb(db);
    return { ok: true };
  },

  async closeBill(session, billId, { unpaid = false, note = '' }, idempotencyKey = generateIdempotencyKey()) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['RECEPTION'], { unpaid, note }, 'CLOSE_BILL', `POST /v1/bills/${billId}/close`);

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/bills/${billId}/close`, {
        session,
        body: { unpaid: Boolean(unpaid), note: note ? String(note).trim() : undefined },
        idempotencyKey,
      });
      return res.data;
    }

    if (db.idempotencyCache[idempotencyKey]) return db.idempotencyCache[idempotencyKey];

    const bill = db.bills.find((b) => b.bill_id === billId && b.status === 'OPEN');
    if (!bill) throw Object.assign(new Error('Bill không tồn tại hoặc đã đóng.'), { status: 409 });

    const pending = bill.items.filter((i) => i.status === 'ORDERED');
    if (pending.length > 0) {
      throw Object.assign(
        new Error(`409 PENDING_ITEMS: Vẫn còn ${pending.length} món chưa được bếp phục vụ hoặc từ chối.`),
        { status: 409, code: 'PENDING_ITEMS' }
      );
    }

    const servedTotal = bill.items.filter((i) => i.status === 'SERVED').reduce((s, i) => s + i.price, 0);
    if (servedTotal > 0 && unpaid && !String(note || '').trim()) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Bắt buộc nhập ghi chú khi đóng bill khách không trả tiền.'), { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const today = getTodayVnDate();
    let outcome = 'PAID';
    if (servedTotal === 0) outcome = 'EMPTY';
    else if (unpaid) outcome = 'UNPAID';

    bill.status = 'CLOSED';
    bill.outcome = outcome;
    bill.closed_at = nowIso;
    bill.closed_by = session.username;
    bill.note = String(note || '').trim();
    bill.total = servedTotal;

    const table = db.tables.find((t) => t.table_id === bill.table_id);
    if (table) {
      table.status = 'FREE';
      table.bill_id = null;
      table.guest_count = 0;
    }

    if (outcome === 'PAID') {
      db.financeLedger.unshift({
        id: 'FIN-' + Date.now().toString().slice(-6),
        date: today,
        type: 'REVENUE',
        amount: servedTotal,
        ref: bill.bill_id,
        note: `Thanh toán ${bill.table_name}`,
      });
    } else if (outcome === 'UNPAID') {
      db.financeLedger.unshift({
        id: 'UNP-' + Date.now().toString().slice(-6),
        date: today,
        type: 'UNPAID_BILL',
        amount: servedTotal,
        ref: bill.bill_id,
        note: `Khách bỏ về chưa trả tiền: ${bill.note}`,
      });
    }

    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: outcome === 'EMPTY' ? 'CLOSE_EMPTY_BILL' : outcome === 'UNPAID' ? 'UNPAID_BILL' : 'CLOSE_PAID_BILL',
      resource: bill.bill_id,
      status: outcome === 'UNPAID' ? 'ALERT' : 'SUCCESS',
      detail: { outcome, total_vnd: servedTotal, note: bill.note },
    });

    const result = { bill_id: bill.bill_id, outcome, total: servedTotal };
    db.idempotencyCache[idempotencyKey] = result;
    saveLocalDb(db);
    return result;
  },

  async getClosedBills(session, { from = getTodayVnDate(), to = getTodayVnDate() } = {}) {
    const rbac = checkRbacPermission(session, ['RECEPTION']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    const today = getTodayVnDate();
    const isAdmin = session.roles.includes('ADMIN');
    const effFrom = isAdmin ? from || today : today;
    const effTo = isAdmin ? to || today : today;

    if (effFrom > effTo || daysBetweenInclusive(effFrom, effTo) > 31) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Khoảng ngày xem lịch sử bill tối đa 31 ngày mỗi lần.'), {
        status: 400,
        code: 'VALIDATION_ERROR',
      });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/bills${buildQuery({ status: 'CLOSED', from: effFrom, to: effTo })}`, { session });
      return listFrom(res.data, 'bills', 'items').map(normalizeBill);
    }

    const db = loadLocalDb();
    return db.bills
      .filter((b) => {
        if (b.status !== 'CLOSED') return false;
        const d = toVnDate(b.closed_at || b.opened_at) || today;
        return (!effFrom || d >= effFrom) && (!effTo || d <= effTo);
      })
      .map(normalizeBill);
  },

  // ---------- 4.3 Function `inventory` ----------
  async getIngredients(session, { from = '', to = '', ingredient_id = '' } = {}) {
    const rbac = checkRbacPermission(session, ['INVENTORY']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: rbac.httpStatus });

    if (from && to && (from > to || daysBetweenInclusive(from, to) > 31)) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Khoảng ngày lịch sử kho tối đa 31 ngày mỗi lần.'), {
        status: 400,
        code: 'VALIDATION_ERROR',
      });
    }

    if (isLiveAwsConfigured()) {
      const [ingRes, rcpRes, cntRes, movRes] = await Promise.all([
        liveFetch('GET', '/ingredients', { session }),
        liveFetch('GET', `/inventory/receipts${buildQuery({ from, to })}`, { session }),
        liveFetch('GET', `/inventory/counts${buildQuery({ from, to })}`, { session }),
        liveFetch('GET', `/inventory/movements${buildQuery({ ingredient_id, from, to })}`, { session }),
      ]);
      const ingredients = listFrom(ingRes.data, 'ingredients', 'items').map(normalizeIngredient);
      return {
        ingredients,
        receipts: listFrom(rcpRes.data, 'receipts', 'items'),
        counts: listFrom(cntRes.data, 'counts', 'items'),
        movements: listFrom(movRes.data, 'movements', 'items'),
      };
    }

    const db = loadLocalDb();
    const filterByDate = (iso) => {
      if (!from && !to) return true;
      const d = toVnDate(iso);
      if (!d) return true;
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    };

    return {
      ingredients: db.ingredients.map(normalizeIngredient),
      receipts: db.receipts.filter((r) => filterByDate(r.created_at)),
      counts: db.counts.filter((c) => filterByDate(c.created_at)),
      movements: db.movements.filter(
        (m) => (!ingredient_id || m.ingredient_id === ingredient_id) && filterByDate(m.timestamp)
      ),
    };
  },

  async createIngredient(session, { name, base_unit, pack_units = [], min_threshold = 0 }) {
    const db = loadLocalDb();
    const body = {
      name: String(name || '').trim(),
      base_unit: String(base_unit || '').trim(),
      pack_units: pack_units.filter((p) => p.name && Number(p.factor) > 0),
      min_threshold: Number(min_threshold) || 0,
    };
    this._guardWrite(db, session, ['ADMIN'], body, 'CREATE_INGREDIENT', 'POST /v1/ingredients');
    if (!body.name || !body.base_unit) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Tên và đơn vị gốc là bắt buộc.'), { status: 400 });
    }
    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', '/ingredients', { session, body });
      return res.data;
    }

    const slug = body.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const ing = {
      ingredient_id: slug || 'ing-' + Date.now().toString(36),
      ...body,
      on_hand: 0,
      reserved: 0,
      unit_price: 0,
      last_restocked: null,
    };
    db.ingredients.push(ing);
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'CREATE_INGREDIENT', resource: ing.ingredient_id, status: 'SUCCESS', detail: ing });
    saveLocalDb(db);
    return ing;
  },

  async updateIngredient(session, ingredientId, { name, base_unit, pack_units, min_threshold }) {
    const db = loadLocalDb();
    const body = { name, base_unit, pack_units, min_threshold: Number(min_threshold) || 0 };
    this._guardWrite(db, session, ['ADMIN'], body, 'UPDATE_INGREDIENT', `PUT /v1/ingredients/${ingredientId}`);
    if (isLiveAwsConfigured()) {
      const res = await liveFetch('PUT', `/ingredients/${ingredientId}`, { session, body });
      return res.data;
    }
    const ing = db.ingredients.find((i) => i.ingredient_id === ingredientId);
    if (!ing) throw Object.assign(new Error('Không tìm thấy nguyên liệu.'), { status: 404 });

    const usedInRecipe = db.menuItems.some((m) => (m.recipe || []).some((r) => r.ingredient_id === ingredientId));
    if (base_unit && base_unit !== ing.base_unit && usedInRecipe) {
      throw Object.assign(new Error('409 STATE_CONFLICT: Không thể đổi đơn vị gốc khi nguyên liệu đang dùng trong công thức món.'), { status: 409 });
    }
    if (name) ing.name = String(name).trim();
    if (base_unit) ing.base_unit = String(base_unit).trim();
    if (Array.isArray(pack_units)) ing.pack_units = pack_units;
    if (min_threshold !== undefined) ing.min_threshold = Number(min_threshold) || 0;
    appendAudit(db, { actor: session.username, role: session.activeRole, action: 'UPDATE_INGREDIENT', resource: ingredientId, status: 'SUCCESS', detail: ing });
    saveLocalDb(db);
    return ing;
  },

  async createReceipt(session, { note = '', items = [] }, idempotencyKey = generateIdempotencyKey()) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['INVENTORY'], { note, items }, 'INVENTORY_RECEIPT', 'POST /v1/inventory/receipts');

    if (!items.length || items.length > 25) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Phiếu nhập phải có từ 1 đến 25 dòng.'), { status: 400 });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', '/inventory/receipts', {
        session,
        body: { note: note || undefined, items },
        idempotencyKey,
      });
      return res.data;
    }

    if (db.idempotencyCache[idempotencyKey]) return db.idempotencyCache[idempotencyKey];

    const nowIso = new Date().toISOString();
    const today = getTodayVnDate();
    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    let totalVnd = 0;
    const processedLines = [];

    for (const line of items) {
      const ing = ingMap[line.ingredient_id];
      if (!ing) throw Object.assign(new Error(`Không tìm thấy nguyên liệu ${line.ingredient_id}`), { status: 404 });
      const qty = Number(line.qty || 0);
      const unitPrice = Number(line.unit_price || 0);
      if (qty <= 0 || unitPrice <= 0) {
        throw Object.assign(new Error('Số lượng và đơn giá phải lớn hơn 0.'), { status: 400 });
      }
      const pack = (ing.pack_units || []).find((p) => p.name === line.unit);
      const factor = pack ? Number(pack.factor) : 1;
      const baseQty = Math.round(qty * factor * 1000) / 1000;
      const subtotal = Math.round(qty * unitPrice);
      totalVnd += subtotal;

      ing.on_hand = Math.round((Number(ing.on_hand) + baseQty) * 1000) / 1000;
      ing.unit_price = Number((unitPrice / factor).toFixed(2));
      ing.last_restocked = today;

      processedLines.push({
        ingredient_id: ing.ingredient_id,
        name: ing.name,
        qty,
        unit: line.unit || ing.base_unit,
        base_qty: baseQty,
        unit_price_vnd: unitPrice,
        subtotal_vnd: subtotal,
      });

      db.movements.unshift({
        movement_id: 'MOV-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90),
        timestamp: nowIso,
        ingredient_id: ing.ingredient_id,
        ingredient_name: ing.name,
        kind: 'RECEIPT',
        delta_base: baseQty,
        unit: ing.base_unit,
        actor: session.username,
        note: `Nhập ${qty} ${line.unit || ing.base_unit} (${formatVnd(subtotal)})`,
      });
    }

    const receipt = {
      receipt_id: 'RCP-' + Date.now().toString().slice(-6),
      created_at: nowIso,
      actor: session.username,
      note: String(note || '').trim(),
      total_vnd: totalVnd,
      items: processedLines,
    };
    db.receipts.unshift(receipt);
    db.financeLedger.unshift({
      id: 'EXP-' + Date.now().toString().slice(-5),
      date: today,
      type: 'INGREDIENT_SPEND',
      amount: totalVnd,
      ref: receipt.receipt_id,
      note: `Phiếu nhập kho ${receipt.receipt_id}`,
    });

    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'INVENTORY_RECEIPT',
      resource: receipt.receipt_id,
      status: 'SUCCESS',
      detail: { total_vnd: totalVnd, lines: processedLines.length, sns_alert_sent: true },
    });

    db.idempotencyCache[idempotencyKey] = receipt;
    saveLocalDb(db);
    return receipt;
  },

  async submitStockCount(session, { items = [], dryRun = false }, idempotencyKey = generateIdempotencyKey()) {
    const db = loadLocalDb();
    this._guardWrite(
      db,
      session,
      ['INVENTORY'],
      { items },
      'INVENTORY_COUNT',
      `POST /v1/inventory/counts${dryRun ? '?dry_run=true' : ''}`
    );

    if (!items.length || items.length > 30) {
      throw Object.assign(new Error('400 VALIDATION_ERROR: Phiếu kiểm kê từ 1 đến 30 dòng.'), { status: 400 });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('POST', `/inventory/counts${dryRun ? '?dry_run=true' : ''}`, {
        session,
        body: { items },
        idempotencyKey: dryRun ? undefined : idempotencyKey,
      });
      return res.data;
    }

    if (!dryRun && db.idempotencyCache[idempotencyKey]) return db.idempotencyCache[idempotencyKey];

    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    const results = [];
    const nowIso = new Date().toISOString();
    const today = getTodayVnDate();

    for (const line of items) {
      const ing = ingMap[line.ingredient_id];
      if (!ing) continue;
      const qty = Number(line.qty);
      if (Number.isNaN(qty) || qty < 0) throw Object.assign(new Error('Số lượng kiểm kê không hợp lệ.'), { status: 400 });
      const pack = (ing.pack_units || []).find((p) => p.name === line.unit);
      const factor = pack ? Number(pack.factor) : 1;
      const actualBase = Math.round(qty * factor * 1000) / 1000;
      const bookBase = Number(ing.on_hand);
      const diff = Math.round((actualBase - bookBase) * 1000) / 1000;
      const lossVnd = diff < 0 ? Math.round(Math.abs(diff) * Number(ing.unit_price || 0)) : 0;

      results.push({
        ingredient_id: ing.ingredient_id,
        name: ing.name,
        book: bookBase,
        actual: actualBase,
        unit: ing.base_unit,
        diff,
        loss_vnd: lossVnd,
      });

      if (!dryRun) {
        ing.on_hand = actualBase;
        db.movements.unshift({
          movement_id: 'MOV-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90),
          timestamp: nowIso,
          ingredient_id: ing.ingredient_id,
          ingredient_name: ing.name,
          kind: 'ADJUST',
          delta_base: diff,
          unit: ing.base_unit,
          actor: session.username,
          note: `Kiểm kê thực tế: sổ ${bookBase} -> thực ${actualBase}${ing.base_unit}`,
        });
        if (lossVnd > 0) {
          db.financeLedger.unshift({
            id: 'LOSS-' + Date.now().toString().slice(-5),
            date: today,
            type: 'LOSS',
            amount: lossVnd,
            ref: ing.ingredient_id,
            note: `Hao hụt kiểm kê ${ing.name}: ${diff}${ing.base_unit}`,
          });
        }
      }
    }

    if (!dryRun) {
      const countRecord = {
        count_id: 'CNT-' + Date.now().toString().slice(-6),
        created_at: nowIso,
        actor: session.username,
        items: results,
      };
      db.counts.unshift(countRecord);
      appendAudit(db, {
        actor: session.username,
        role: session.activeRole,
        action: 'INVENTORY_COUNT',
        resource: countRecord.count_id,
        status: results.some((r) => r.loss_vnd > 100000) ? 'ALERT' : 'SUCCESS',
        detail: { items: results },
      });
      db.idempotencyCache[idempotencyKey] = { dry_run: false, items: results, record: countRecord };
      saveLocalDb(db);
      return db.idempotencyCache[idempotencyKey];
    }

    return { dry_run: true, items: results };
  },

  // ---------- 4.4 Function `finance` ----------
  async getFinanceDaily(session, date = getTodayVnDate(), { skipAudit = false } = {}) {
    const db = loadLocalDb();
    const rbac = checkRbacPermission(session, ['ADMIN']);
    if (!rbac.allowed) {
      db.securityMetrics.rbacDeniedCount += 1;
      appendAudit(db, {
        actor: session?.username,
        role: (session?.roles || [])[0],
        action: 'RBAC_DENIED',
        resource: `GET /v1/finance/daily/${date}`,
        status: 'DENIED',
        detail: { event: 'RBAC_DENIED', required_roles: ['ADMIN'], user_groups: session?.roles || [] },
      });
      saveLocalDb(db);
      throw Object.assign(new Error(rbac.message), { status: 403 });
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/finance/daily/${date}`, { session });
      return normalizeFinanceDaily(res.data);
    }

    // Ghi audit việc ADMIN xem báo cáo tài chính (theo đặc tả §3 dòng 44, chống ghi trùng trong 60s)
    if (!skipAudit) {
      const latest = db.auditLogs[0];
      const recentlyLogged =
        latest &&
        latest.action === 'VIEW_FINANCE_REPORT' &&
        latest.resource === `finance/daily/${date}` &&
        Date.now() - new Date(latest.timestamp).getTime() < 60000;
      if (!recentlyLogged) {
        appendAudit(db, {
          actor: session.username,
          role: session.activeRole,
          action: 'VIEW_FINANCE_REPORT',
          resource: `finance/daily/${date}`,
          status: 'SUCCESS',
          detail: { date },
        });
        saveLocalDb(db);
      }
    }

    const today = getTodayVnDate();
    const targetDate = date || today;
    const matchBillDate = (b) => {
      const d = toVnDate(b.closed_at || b.opened_at) || today;
      return d === targetDate;
    };

    const dayBills = db.bills.filter((b) => b.status === 'CLOSED' && matchBillDate(b));
    const paidBills = dayBills.filter((b) => b.outcome === 'PAID');
    const unpaidBills = dayBills.filter((b) => b.outcome === 'UNPAID');
    const emptyBills = dayBills.filter((b) => b.outcome === 'EMPTY');
    const cancelledByCustomer = db.bills
      .filter(matchBillDate)
      .reduce(
        (sum, b) => sum + b.items.filter((i) => i.status === 'REJECTED' && i.reason === 'CUSTOMER_REQUEST').length,
        0
      );

    // Tính lượng nguyên liệu ước tính đã dùng theo công thức các phần SERVED trong ngày (§4.4 & §6)
    const ingMap = Object.fromEntries(db.ingredients.map((i) => [i.ingredient_id, i]));
    const usageByIng = {};
    for (const b of db.bills.filter(matchBillDate)) {
      for (const it of b.items || []) {
        if (it.status !== 'SERVED') continue;
        for (const r of it.recipe_snapshot || []) {
          usageByIng[r.ingredient_id] = (usageByIng[r.ingredient_id] || 0) + Number(r.qty || 0);
        }
      }
    }
    const estimatedUsage = Object.entries(usageByIng).map(([ingId, qty]) => ({
      ingredient_id: ingId,
      name: ingMap[ingId]?.name || ingId,
      qty: Math.round(qty * 1000) / 1000,
      unit: ingMap[ingId]?.base_unit || '',
    }));

    const dayLedger = db.financeLedger.filter((f) => (f.date || today) === targetDate);
    const revenue = dayLedger.filter((f) => f.type === 'REVENUE').reduce((s, f) => s + f.amount, 0);
    const ingredientSpend = dayLedger.filter((f) => f.type === 'INGREDIENT_SPEND').reduce((s, f) => s + f.amount, 0);
    const lossTotal = dayLedger.filter((f) => f.type === 'LOSS').reduce((s, f) => s + f.amount, 0);
    const unpaidTotal = unpaidBills.reduce((s, b) => s + (b.total || 0), 0);

    return {
      date: targetDate,
      closed_bills: paidBills.length,
      unpaid_bills: { count: unpaidBills.length, value_vnd: unpaidTotal },
      empty_bills_closed: emptyBills.length,
      items_cancelled_by_customer: cancelledByCustomer,
      revenue,
      ingredient_spend: ingredientSpend,
      profit: revenue - ingredientSpend,
      estimated_usage: estimatedUsage,
      loss: { total_vnd: lossTotal, items: dayLedger.filter((f) => f.type === 'LOSS') },
      loss_vnd: lossTotal,
      ledger: dayLedger,
      low_or_out_ingredients: db.ingredients.filter((i) => computeIngredientStatus(i) !== 'IN_STOCK'),
      last_stock_count: db.counts[0]?.created_at || null,
    };
  },

  async getFinanceSummary(session, { from = getTodayVnDate(), to = getTodayVnDate() } = {}) {
    const rbac = checkRbacPermission(session, ['ADMIN']);
    if (!rbac.allowed) throw Object.assign(new Error(rbac.message), { status: 403 });
    const span = daysBetweenInclusive(from, to);
    if (from > to || span > 31) {
      throw Object.assign(
        new Error('400 VALIDATION_ERROR: Khoảng thời gian báo cáo không hợp lệ hoặc vượt quá 31 ngày mỗi lần.'),
        { status: 400, code: 'VALIDATION_ERROR' }
      );
    }

    if (isLiveAwsConfigured()) {
      const res = await liveFetch('GET', `/finance/summary${buildQuery({ from, to })}`, { session });
      return res.data;
    }

    const daily = await this.getFinanceDaily(session, to, { skipAudit: true });
    const historicalSamples = [
      { offset: -6, revenue: 2850000, ingredient_spend: 1150000 },
      { offset: -5, revenue: 3120000, ingredient_spend: 1300000 },
      { offset: -4, revenue: 2940000, ingredient_spend: 1200000 },
      { offset: -3, revenue: 4180000, ingredient_spend: 1800000 },
      { offset: -2, revenue: 5640000, ingredient_spend: 2100000 },
      { offset: -1, revenue: 6250000, ingredient_spend: 2450000 },
    ];

    const days = [
      ...historicalSamples.map((h) => {
        const dStr = shiftVnDate(to, h.offset);
        return {
          date: dStr.slice(5),
          full_date: dStr,
          revenue: h.revenue,
          ingredient_spend: h.ingredient_spend,
          profit: h.revenue - h.ingredient_spend,
        };
      }),
      {
        date: to.slice(5),
        full_date: to,
        revenue: daily.revenue,
        ingredient_spend: daily.ingredient_spend,
        profit: daily.profit,
      },
    ];

    return {
      from,
      to,
      total_revenue: daily.revenue,
      total_ingredient_spend: daily.ingredient_spend,
      total_profit: daily.profit,
      total_loss_vnd: daily.loss_vnd,
      days,
    };
  },

  // ---------- 4.5 Function `audit` ----------
  async getAuditLogs(session, filters = {}) {
    const db = loadLocalDb();
    const rbac = checkRbacPermission(session, ['ADMIN']);
    if (!rbac.allowed) {
      db.securityMetrics.rbacDeniedCount += 1;
      appendAudit(db, {
        actor: session?.username,
        role: (session?.roles || [])[0],
        action: 'RBAC_DENIED',
        resource: 'GET /v1/audit-logs',
        status: 'DENIED',
        detail: { event: 'RBAC_DENIED', required_roles: ['ADMIN'], user_groups: session?.roles || [] },
      });
      saveLocalDb(db);
      throw Object.assign(new Error(rbac.message), { status: 403 });
    }

    if (isLiveAwsConfigured()) {
      const qs = buildQuery({
        from: filters.from,
        to: filters.to,
        actor: filters.actor,
        action: filters.action,
        resource: filters.resource,
        cursor: filters.cursor,
        limit: Math.min(200, Math.max(1, Number(filters.limit) || 50)),
      });
      const res = await liveFetch('GET', `/audit-logs${qs}`, { session });
      const logs = listFrom(res.data, 'items', 'logs').map(normalizeAuditLog);
      return {
        logs,
        next_cursor: res.data?.next_cursor || res.data?.cursor || null,
        metrics: db.securityMetrics,
        securitySettings: db.securitySettings,
      };
    }

    let logs = db.auditLogs.map(normalizeAuditLog);
    if (filters.from) {
      logs = logs.filter((l) => (toVnDate(l.timestamp) || '') >= filters.from);
    }
    if (filters.to) {
      logs = logs.filter((l) => (toVnDate(l.timestamp) || '') <= filters.to);
    }
    if (filters.actor) {
      const ac = filters.actor.toLowerCase();
      logs = logs.filter((l) => (l.actor || '').toLowerCase().includes(ac));
    }
    if (filters.action) {
      const act = filters.action.toLowerCase();
      logs = logs.filter((l) => (l.action || '').toLowerCase().includes(act));
    }
    if (filters.resource) {
      const resStr = filters.resource.toLowerCase();
      logs = logs.filter((l) => (l.resource || '').toLowerCase().includes(resStr));
    }
    if (filters.status && filters.status !== 'ALL') {
      logs = logs.filter((l) => l.status === filters.status);
    }
    if (filters.role && filters.role !== 'ALL') {
      logs = logs.filter((l) => l.role === filters.role);
    }
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase();
      logs = logs.filter(
        (l) =>
          (l.actor || '').toLowerCase().includes(kw) ||
          (l.action || '').toLowerCase().includes(kw) ||
          (l.resource || '').toLowerCase().includes(kw) ||
          JSON.stringify(l.detail || {}).toLowerCase().includes(kw)
      );
    }
    return {
      logs,
      next_cursor: null,
      metrics: db.securityMetrics,
      securitySettings: db.securitySettings,
    };
  },

  async toggleSecurityDefense(session, key, value) {
    const db = loadLocalDb();
    this._guardWrite(db, session, ['ADMIN'], { key, value }, 'TOGGLE_SECURITY_DEFENSE', 'PATCH /v1/security/settings');
    db.securitySettings[key] = Boolean(value);
    appendAudit(db, {
      actor: session.username,
      role: session.activeRole,
      action: 'SECURITY_CONFIG_CHANGE',
      resource: key,
      status: value ? 'SUCCESS' : 'ALERT',
      detail: { setting: key, enabled: Boolean(value) },
    });
    saveLocalDb(db);
    return db.securitySettings;
  },

  // Phòng Lab giả lập hoặc Bắn thử trực tiếp lên AWS API Gateway + WAF
  async runPentestSimulation(session, scenario, { targetLiveAws = false } = {}) {
    const cfg = loadAwsConfig();

    // Nếu người dùng chọn bắn thử trực tiếp lên API Gateway AWS thật
    if (targetLiveAws && isLiveAwsConfigured(cfg)) {
      const nowIso = new Date().toISOString();
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (scenario.id !== 'RBAC_ESCALATION' && session?.idToken) {
          headers.Authorization = `Bearer ${session.idToken}`;
        }
        const path = scenario.livePath || '/bills';
        const method = scenario.liveMethod || 'POST';
        const res = await fetch(`${cfg.apiGatewayUrl}/v1${path}`, {
          method,
          headers,
          body: method === 'GET' ? undefined : scenario.payload,
        });
        const text = await res.text();
        let parsed = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // keep text
        }
        const blocked = res.status === 401 || res.status === 403 || res.status === 413 || res.status === 429;
        return {
          id: scenario.id,
          name: scenario.name,
          timestamp: nowIso,
          blocked,
          httpStatus: res.status,
          layer: `AWS Live (${cfg.apiGatewayUrl})`,
          responseBody: parsed,
        };
      } catch (e) {
        return {
          id: scenario.id,
          name: scenario.name,
          timestamp: nowIso,
          blocked: true,
          httpStatus: 0,
          layer: 'AWS Network / CORS Block',
          responseBody: { error: e.message },
        };
      }
    }

    const db = loadLocalDb();
    const wafActive = Boolean(db.securitySettings.wafEnabled);
    const rbacActive = Boolean(db.securitySettings.rbacStrictMode);
    const nowIso = new Date().toISOString();

    const makeResult = (blocked, httpStatus, ruleOrLayer, responseBody, logAction, logStatus) => {
      if (blocked) {
        if (logAction.startsWith('WAF_')) db.securityMetrics.wafBlockedCount += 1;
        if (logAction === 'WAF_BLOCK_SQLI') db.securityMetrics.sqliBlockedCount += 1;
        if (logAction === 'WAF_BLOCK_XSS') db.securityMetrics.xssBlockedCount += 1;
        if (logAction === 'WAF_BLOCK_BAD_INPUT') db.securityMetrics.badInputsBlockedCount += 1;
        if (logAction === 'WAF_RATE_LIMIT') db.securityMetrics.rateLimitedCount += 1;
        if (logAction === 'RBAC_DENIED') db.securityMetrics.rbacDeniedCount += 1;
        db.securityMetrics.lastAttackAt = nowIso;
      }
      appendAudit(db, {
        actor: scenario.spoofedActor || 'pentest_scanner',
        role: scenario.spoofedRole || 'PUBLIC_INTERNET',
        source_ip: scenario.sourceIp || '45.155.205.99',
        action: logAction,
        resource: scenario.endpoint,
        status: logStatus,
        detail: {
          mode: blocked ? 'DEFENSE_ACTIVE' : 'VULNERABLE_NO_WAF',
          layer: ruleOrLayer,
          http_status: httpStatus,
          payload: String(scenario.payload || '').slice(0, 140),
        },
      });
      saveLocalDb(db);
      return {
        id: scenario.id,
        name: scenario.name,
        timestamp: nowIso,
        blocked,
        httpStatus,
        layer: ruleOrLayer,
        responseBody,
      };
    };

    if (scenario.id === 'SQLI') {
      if (wafActive) {
        return makeResult(
          true,
          403,
          'AWS WAF v2 (AWSManagedRulesSQLiRuleSet)',
          { error: { code: 'WAF_FORBIDDEN', message: '403 Forbidden — Request blocked by AWS WAF SQLi rule.' } },
          'WAF_BLOCK_SQLI',
          'BLOCKED'
        );
      }
      return makeResult(
        false,
        200,
        'KHÔNG CÓ WAF (Tầng biên mở)',
        { warning: 'Payload độc hại đã đi xuyên qua API Gateway tới Lambda! (Mô phỏng trước khi bật WAF)' },
        'PENTEST_BYPASS_SQLI',
        'ALERT'
      );
    }

    if (scenario.id === 'XSS') {
      if (wafActive) {
        return makeResult(
          true,
          403,
          'AWS WAF v2 (AWSManagedRulesCommonRuleSet) + CloudFront XSS/CSP Headers',
          { error: { code: 'WAF_FORBIDDEN', message: '403 Forbidden — XSS payload rejected at CloudFront/API Edge.' } },
          'WAF_BLOCK_XSS',
          'BLOCKED'
        );
      }
      return makeResult(
        false,
        201,
        'KHÔNG CÓ WAF',
        { warning: 'Script <script>alert(1)<\/script> đã lọt vào input! Rủi ro đánh cắp phiên trình duyệt.' },
        'PENTEST_BYPASS_XSS',
        'ALERT'
      );
    }

    if (scenario.id === 'LOG4J') {
      if (wafActive) {
        return makeResult(
          true,
          403,
          'AWS WAF v2 (AWSManagedRulesKnownBadInputsRuleSet)',
          { error: { code: 'WAF_FORBIDDEN', message: '403 Forbidden — Known Bad Input (${jndi:...}) blocked.' } },
          'WAF_BLOCK_BAD_INPUT',
          'BLOCKED'
        );
      }
      return makeResult(
        false,
        200,
        'KHÔNG CÓ WAF',
        { warning: 'Chuỗi khai thác JNDI đi thẳng vào log server!' },
        'PENTEST_BYPASS_LOG4J',
        'ALERT'
      );
    }

    if (scenario.id === 'RBAC_ESCALATION') {
      if (rbacActive) {
        return makeResult(
          true,
          403,
          'Lambda @require_roles(["ADMIN"]) (rbac_decorator.py)',
          { error: 'Forbidden', message: 'Bạn không có quyền thực hiện thao tác này.' },
          'RBAC_DENIED',
          'DENIED'
        );
      }
      return makeResult(
        false,
        200,
        'TẮT RBAC DECORATOR',
        { leaked_revenue_today: 1850000, note: 'Lỗi Broken Access Control: WAITER xem được sổ doanh thu!' },
        'PENTEST_BYPASS_RBAC',
        'ALERT'
      );
    }

    if (scenario.id === 'BRUTE_FORCE') {
      if (wafActive) {
        return makeResult(
          true,
          429,
          'API Gateway Throttling (50 RPS) + WAF RateLimitPerIP (1000 req/5m)',
          { error: { code: 'RATE_LIMITED', message: '429 Too Many Requests / 403 Rate Limit Block.' } },
          'WAF_RATE_LIMIT',
          'BLOCKED'
        );
      }
      return makeResult(
        false,
        200,
        'KHÔNG GIỚI HẠN TỐC ĐỘ',
        { warning: 'Hacker gửi 500 request/phút liên tục làm tăng chi phí Lambda & DynamoDB RCU!' },
        'PENTEST_BYPASS_FLOOD',
        'ALERT'
      );
    }

    return makeResult(
      true,
      413,
      'Lambda Input Validation Guard (Max 10 KB)',
      { error: { code: 'PAYLOAD_TOO_LARGE', message: '413 Payload Too Large — Đã chặn gói tin > 10 KB tránh tràn bộ nhớ/ghi DB.' } },
      'PAYLOAD_SIZE_BLOCKED',
      'BLOCKED'
    );
  },
};
