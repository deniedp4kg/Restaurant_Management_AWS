import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../services/apiClient.js';
import { getTodayVnDate } from '../data/mockData.js';
import { formatPrice, TEXT } from '../i18n.js';

export default function FinanceAndAdminPage({ session, lang = 'vi', showToast }) {
  const t = TEXT[lang] || TEXT.vi;
  const isEn = lang === 'en';

  const [finance, setFinance] = useState(null);
  const [summary, setSummary] = useState(null);
  const [dateFrom, setDateFrom] = useState(getTodayVnDate());
  const [dateTo, setDateTo] = useState(getTodayVnDate());

  const [menu, setMenu] = useState({ categories: [], items: [] });
  const [ingredients, setIngredients] = useState([]);
  const [tables, setTables] = useState([]);
  const [closedBills, setClosedBills] = useState([]);
  const [subTab, setSubTab] = useState('FINANCE'); // FINANCE | MENU | INGREDIENTS | TABLES

  // Category form
  const [catName, setCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);

  // Menu Dish create/edit form (supports multi-ingredient recipe)
  const [editingDishId, setEditingDishId] = useState(null);
  const [dishName, setDishName] = useState('');
  const [dishPrice, setDishPrice] = useState(48000);
  const [dishCat, setDishCat] = useState('CAT_MAIN');
  const [dishDesc, setDishDesc] = useState('');
  const [dishRecipe, setDishRecipe] = useState([{ ingredient_id: 'thit-bo', qty: 120 }]);
  const [presignedInfo, setPresignedInfo] = useState(null);

  // Ingredient create/edit form (ADMIN only per §4.3)
  const [editingIngId, setEditingIngId] = useState(null);
  const [ingName, setIngName] = useState('');
  const [ingBaseUnit, setIngBaseUnit] = useState('g');
  const [ingPackName, setIngPackName] = useState('kg');
  const [ingPackFactor, setIngPackFactor] = useState(1000);
  const [ingMinThreshold, setIngMinThreshold] = useState(1000);

  // Table create/edit form
  const [editingTableId, setEditingTableId] = useState(null);
  const [newTableName, setNewTableName] = useState('');
  const [newTableArea, setNewTableArea] = useState('Tầng 1');
  const [newTableSeats, setNewTableSeats] = useState(4);

  const loadAll = useCallback(async () => {
    try {
      const [fin, sum, mn, inv, tbls, closed] = await Promise.all([
        api.getFinanceDaily(session, dateTo),
        api.getFinanceSummary(session, { from: dateFrom, to: dateTo }),
        api.getMenu(session),
        api.getIngredients(session),
        api.getTables(session),
        api.getClosedBills(session, { from: dateFrom, to: dateTo }),
      ]);
      setFinance(fin);
      setSummary(sum);
      setMenu(mn);
      setIngredients(inv.ingredients);
      setTables(tbls);
      setClosedBills(closed);
    } catch (e) {
      showToast(e.message, 'err');
    }
  }, [session, dateFrom, dateTo, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCatId) {
        await api.updateCategory(session, editingCatId, { name: catName });
        showToast(isEn ? 'Renamed category.' : 'Đã đổi tên loại món.', 'ok');
      } else {
        await api.createCategory(session, { name: catName });
        showToast(isEn ? 'Created category.' : 'Đã thêm loại món mới.', 'ok');
      }
      setCatName('');
      setEditingCatId(null);
      loadAll();
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  const handleRequestPresignedUrl = async (dishId) => {
    try {
      const res = await api.requestDishImageUploadUrl(session, dishId, {
        content_type: 'image/jpeg',
        size: 245000,
      });
      setPresignedInfo({ dishId, ...res });
      showToast(isEn ? 'Generated S3 Pre-signed Upload URL!' : 'Đã cấp S3 Pre-signed Upload URL (hết hạn 300s)!', 'info');
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await api.deleteCategory(session, catId);
      showToast(isEn ? 'Deleted category.' : 'Đã xóa loại món.', 'info');
      loadAll();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const startEditDish = (dish) => {
    setEditingDishId(dish.item_id);
    setDishName(dish.name);
    setDishPrice(dish.price);
    setDishCat(dish.category_id);
    setDishDesc(dish.description || '');
    setDishRecipe(dish.recipe?.length ? dish.recipe : [{ ingredient_id: ingredients[0]?.ingredient_id || 'thit-bo', qty: 100 }]);
  };

  const resetDishForm = () => {
    setEditingDishId(null);
    setDishName('');
    setDishPrice(48000);
    setDishDesc('');
    setDishRecipe([{ ingredient_id: ingredients[0]?.ingredient_id || 'thit-bo', qty: 120 }]);
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    if (!dishName.trim()) return;
    try {
      const payload = {
        name: dishName,
        category_id: dishCat,
        price: Number(dishPrice),
        description: dishDesc,
        recipe: dishRecipe.map((r) => ({ ingredient_id: r.ingredient_id, qty: Number(r.qty) })),
      };
      if (editingDishId) {
        await api.updateMenuItem(session, editingDishId, payload);
        showToast(isEn ? 'Updated dish & recipe.' : 'Đã cập nhật món ăn & công thức.', 'ok');
      } else {
        await api.createMenuItem(session, payload);
        showToast(isEn ? 'Added dish to menu.' : 'Đã thêm món mới vào thực đơn.', 'ok');
      }
      resetDishForm();
      loadAll();
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  const handleDeleteDish = async (dishId) => {
    try {
      await api.deleteMenuItem(session, dishId);
      showToast(isEn ? 'Deleted dish (old bills keep price snapshot).' : 'Đã xóa món (bill cũ vẫn giữ bản sao giá).', 'info');
      loadAll();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const startEditIngredient = (ing) => {
    setEditingIngId(ing.ingredient_id);
    setIngName(ing.name);
    setIngBaseUnit(ing.base_unit);
    setIngPackName(ing.pack_units?.[0]?.name || '');
    setIngPackFactor(ing.pack_units?.[0]?.factor || 1);
    setIngMinThreshold(ing.min_threshold || 0);
  };

  const resetIngForm = () => {
    setEditingIngId(null);
    setIngName('');
    setIngBaseUnit('g');
    setIngPackName('kg');
    setIngPackFactor(1000);
    setIngMinThreshold(1000);
  };

  const handleCreateIngredient = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: ingName,
        base_unit: ingBaseUnit,
        pack_units: ingPackName ? [{ name: ingPackName, factor: Number(ingPackFactor) || 1 }] : [],
        min_threshold: Number(ingMinThreshold) || 0,
      };
      if (editingIngId) {
        await api.updateIngredient(session, editingIngId, payload);
        showToast(isEn ? 'Updated ingredient.' : 'Đã cập nhật nguyên liệu.', 'ok');
      } else {
        await api.createIngredient(session, payload);
        showToast(isEn ? 'Created ingredient.' : 'Đã tạo nguyên liệu mới.', 'ok');
      }
      resetIngForm();
      loadAll();
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  const startEditTable = (tb) => {
    setEditingTableId(tb.table_id);
    setNewTableName(tb.name);
    setNewTableArea(tb.area || 'Tầng 1');
    setNewTableSeats(tb.seats || 4);
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    try {
      if (editingTableId) {
        await api.updateTable(session, editingTableId, { name: newTableName, area: newTableArea, seats: newTableSeats });
        showToast(isEn ? 'Updated table.' : 'Đã cập nhật thông tin bàn.', 'ok');
      } else {
        await api.createTable(session, { name: newTableName, area: newTableArea, seats: newTableSeats });
        showToast(isEn ? 'Added table.' : 'Đã thêm bàn mới.', 'ok');
      }
      setEditingTableId(null);
      setNewTableName('');
      loadAll();
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  const handleDeleteTable = async (tableId) => {
    try {
      await api.deleteTable(session, tableId);
      showToast(isEn ? 'Deleted table.' : 'Đã xóa bàn.', 'info');
      loadAll();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const weeklyBars = summary?.days?.length
    ? summary.days.map((d) => ({ day: d.date, rev: d.revenue }))
    : [
        { day: 'T3', rev: 2850000 },
        { day: 'T4', rev: 3120000 },
        { day: 'T5', rev: 2940000 },
        { day: 'T6', rev: 4180000 },
        { day: 'T7', rev: 5640000 },
        { day: 'CN', rev: 6250000 },
        { day: isEn ? 'Today' : 'Hôm nay', rev: finance?.revenue || 0 },
      ];
  const maxWeeklyRev = Math.max(...weeklyBars.map((b) => b.rev), 1000000);

  const snsPreviewText = finance
    ? `[SecureTable Daily Report - ${finance.date} 22:00 VN]
- So bill da thanh toan (PAID): ${finance.closed_bills}
- So bill rong da dong (EMPTY): ${finance.empty_bills_closed}
- So bill khach bo ve (UNPAID): ${finance.unpaid_bills.count} (${formatPrice(finance.unpaid_bills.value_vnd, 'vi')})
- So phan khach huy (CUSTOMER_REQUEST): ${finance.items_cancelled_by_customer}
- Thu (Doanh thu): ${formatPrice(finance.revenue, 'vi')}
- Chi (Nhap nguyen lieu): ${formatPrice(finance.ingredient_spend, 'vi')}
- Loi nhuan (Thu - Chi): ${formatPrice(finance.profit, 'vi')}
- Luong nguyen lieu da dung (uoc tinh theo cong thuc): ${
        (finance.estimated_usage || []).length > 0
          ? finance.estimated_usage.map((u) => `${u.name} (${u.qty}${u.unit})`).join(', ')
          : 'Chua phat sinh'
      }
- That thoat kho uoc tinh: ${formatPrice(finance.loss_vnd, 'vi')}
- Kiem ke gan nhat: ${finance.last_stock_count ? new Date(finance.last_stock_count).toLocaleString('vi-VN') : 'Chua kiem ke hom nay (dung ton theo so)'}
- Nguyen lieu duoi nguong: ${
        finance.low_or_out_ingredients.length > 0
          ? finance.low_or_out_ingredients.map((i) => `${i.name} (${i.on_hand}${i.base_unit})`).join(', ')
          : 'Khong co'
      }`
    : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>{t.adminTitle}</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{t.adminSub}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className={`btn btn-sm ${subTab === 'FINANCE' ? 'btn-primary' : ''}`} onClick={() => setSubTab('FINANCE')}>
            💰 {isEn ? 'Finance' : 'Thu Chi'}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'MENU' ? 'btn-primary' : ''}`} onClick={() => setSubTab('MENU')}>
            🍲 {isEn ? 'Menu & Categories' : 'Thực đơn & Loại món'}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'INGREDIENTS' ? 'btn-primary' : ''}`} onClick={() => setSubTab('INGREDIENTS')}>
            🥬 {isEn ? 'Ingredients' : 'Danh mục Nguyên liệu'}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'TABLES' ? 'btn-primary' : ''}`} onClick={() => setSubTab('TABLES')}>
            🪑 {isEn ? 'Tables' : 'Quản lý Bàn'}
          </button>
        </div>
      </div>

      {subTab === 'FINANCE' && finance && (
        <>
          <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>{isEn ? 'From (max 31d)' : 'Từ ngày (tối đa 31 ngày)'}</label>
              <input type="date" className="input" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>{isEn ? 'To' : 'Đến ngày'}</label>
              <input type="date" className="input" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadAll}>
              📊 {isEn ? 'Query /finance/summary' : 'Xem báo cáo'}
            </button>
          </div>

          <div className="grid-4">
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{isEn ? 'Revenue' : 'Doanh thu hôm nay'}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--success)', marginTop: 4 }}>
                {formatPrice(finance.revenue, lang)}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                {finance.closed_bills} {isEn ? 'paid bills' : 'bill đã thu tiền'}
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{isEn ? 'Ingredient Spend' : 'Chi nhập nguyên liệu'}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--info)', marginTop: 4 }}>
                {formatPrice(finance.ingredient_spend, lang)}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                {isEn ? 'Auto-logged on stock receipts' : 'Tự động ghi khi nhập kho'}
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{isEn ? 'Profit (Rev − Spend)' : 'Thu − Chi'}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: finance.profit >= 0 ? 'var(--success)' : 'var(--warning)', marginTop: 4 }}>
                {formatPrice(finance.profit, lang)}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                {finance.profit < 0 ? (isEn ? 'Negative = stock cost not yet recovered' : 'Âm = chưa thu hồi hết vốn nhập') : (isEn ? 'Net positive' : 'Đang có lãi')}
              </div>
            </div>

            <div className="card" style={{ borderColor: finance.loss_vnd + finance.unpaid_bills.value_vnd > 0 ? '#fca5a5' : 'var(--border)' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{isEn ? 'Losses & Unpaid Bills' : 'Thất thoát & Bill chưa thu'}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--danger)', marginTop: 4 }}>
                {formatPrice(finance.loss_vnd + finance.unpaid_bills.value_vnd, lang)}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                {finance.unpaid_bills.count} UNPAID • {finance.empty_bills_closed} EMPTY
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ marginTop: 0 }}>📈 {isEn ? 'Revenue Trend' : 'Biểu đồ Doanh thu'}</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 190, paddingTop: 20 }}>
                {weeklyBars.map((b) => {
                  const pct = Math.max(8, Math.round((b.rev / maxWeeklyRev) * 140));
                  return (
                    <div key={b.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
                        {(b.rev / 1000000).toFixed(1)}M
                      </div>
                      <div style={{ width: '100%', height: pct, borderRadius: '8px 8px 0 0', background: 'var(--primary)' }} />
                      <div style={{ fontSize: 11.5, fontWeight: 700 }}>{b.day}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>📧 {isEn ? '22:00 VN Daily Report (EventBridge → SNS)' : 'Xem trước Báo cáo 22:00 (EventBridge → SNS)'}</h3>
              <pre className="code-block" style={{ color: '#a7f3d0', margin: 0 }}>{snsPreviewText}</pre>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>🧾 {isEn ? 'Closed Bills' : 'Danh sách Bill đã đóng'}</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bill ID</th>
                  <th>{isEn ? 'Table' : 'Bàn'}</th>
                  <th>{isEn ? 'Outcome' : 'Kết quả'}</th>
                  <th>{isEn ? 'Total' : 'Tổng tiền'}</th>
                  <th>{isEn ? 'Note' : 'Ghi chú'}</th>
                </tr>
              </thead>
              <tbody>
                {closedBills.map((b) => (
                  <tr key={b.bill_id}>
                    <td style={{ fontWeight: 700 }}>{b.bill_id}</td>
                    <td>{b.table_name}</td>
                    <td>
                      <span className={`badge ${b.outcome === 'PAID' ? 'badge-green' : b.outcome === 'UNPAID' ? 'badge-red' : 'badge-gray'}`}>
                        {b.outcome}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatPrice(b.total || 0, lang)}</td>
                    <td>{b.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {subTab === 'MENU' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quản lý loại món */}
          <div className="card">
            <h3 style={{ marginTop: 0 }}>🏷️ {isEn ? 'Categories (/v1/categories)' : 'Loại món ăn (/v1/categories)'}</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {menu.categories.map((c) => (
                <div key={c.category_id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 999 }}>
                  <strong>{c.name}</strong>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ minHeight: 24, padding: '2px 8px' }}
                    onClick={() => {
                      setEditingCatId(c.category_id);
                      setCatName(c.name);
                    }}
                  >
                    ✏️
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" style={{ minHeight: 24, padding: '2px 8px' }} onClick={() => handleDeleteCategory(c.category_id)}>
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: 8, maxWidth: 500 }}>
              <input
                className="input"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder={editingCatId ? (isEn ? 'Rename category...' : 'Đổi tên loại món...') : (isEn ? 'New category name...' : 'Tên loại món mới...')}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                {editingCatId ? (isEn ? 'Save' : 'Lưu tên') : `+ ${isEn ? 'Add' : 'Thêm'}`}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatName('');
                  }}
                >
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
              )}
            </form>
          </div>

          {presignedInfo && (
            <div className="card" style={{ background: '#f0fdf4', borderColor: '#86efac' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong>
                  📷 POST /v1/menu/{presignedInfo.dishId}/image-upload-url (S3 Pre-signed URL • {presignedInfo.expires_in}s)
                </strong>
                <button type="button" className="btn btn-sm" onClick={() => setPresignedInfo(null)}>
                  ✕
                </button>
              </div>
              <div className="code-block" style={{ margin: 0, fontSize: 11.5 }}>
                {JSON.stringify(presignedInfo, null, 2)}
              </div>
            </div>
          )}

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>{isEn ? 'Dishes' : 'Danh sách Món ăn'} ({menu.items.length})</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{isEn ? 'Dish' : 'Tên món'}</th>
                    <th>{isEn ? 'Price' : 'Giá bán'}</th>
                    <th>{isEn ? 'Availability' : 'Trạng thái'}</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {menu.items.map((m) => (
                    <tr key={m.item_id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{m.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {(m.recipe || []).map((r) => `${r.ingredient_id}:${r.qty}`).join(', ')}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>{formatPrice(m.price, lang)}</td>
                      <td>
                        <span className={`badge ${m.availability === 'AVAILABLE' ? 'badge-green' : 'badge-red'}`}>
                          {m.availability} ({m.max_portions})
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-sm" title="S3 Upload URL" onClick={() => handleRequestPresignedUrl(m.item_id)}>
                          📷
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => startEditDish(m)}>
                          ✏️
                        </button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteDish(m.item_id)}>
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>
                {editingDishId
                  ? `${isEn ? 'Edit Dish' : 'Sửa món'} (${editingDishId})`
                  : isEn ? 'Add Dish & Recipe (POST /v1/menu)' : 'Thêm Món mới & Công thức (POST /v1/menu)'}
              </h3>
              <form onSubmit={handleSaveDish}>
                <div className="field">
                  <label>{isEn ? 'Dish Name' : 'Tên món'}</label>
                  <input className="input" required value={dishName} onChange={(e) => setDishName(e.target.value)} />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>{isEn ? 'Category' : 'Loại món'}</label>
                    <select className="select" value={dishCat} onChange={(e) => setDishCat(e.target.value)}>
                      {menu.categories.map((c) => (
                        <option key={c.category_id} value={c.category_id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>{isEn ? 'Price (VND)' : 'Giá bán (VND)'}</label>
                    <input type="number" min="1000" step="1000" className="input" value={dishPrice} onChange={(e) => setDishPrice(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>{isEn ? 'Description' : 'Mô tả ngắn'}</label>
                  <input className="input" value={dishDesc} onChange={(e) => setDishDesc(e.target.value)} />
                </div>

                <div className="field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label style={{ margin: 0 }}>{isEn ? 'Recipe Ingredients' : 'Công thức định lượng (trừ kho)'}</label>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setDishRecipe((prev) => [...prev, { ingredient_id: ingredients[0]?.ingredient_id || 'thit-bo', qty: 50 }])}
                    >
                      + {isEn ? 'Ingredient' : 'Thêm nguyên liệu'}
                    </button>
                  </div>
                  {dishRecipe.map((row, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                      <select
                        className="select"
                        value={row.ingredient_id}
                        onChange={(e) =>
                          setDishRecipe((prev) => prev.map((r, i) => (i === idx ? { ...r, ingredient_id: e.target.value } : r)))
                        }
                      >
                        {ingredients.map((i) => (
                          <option key={i.ingredient_id} value={i.ingredient_id}>
                            {i.name} ({i.base_unit})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.001"
                        min="0.001"
                        className="input"
                        style={{ width: 120 }}
                        value={row.qty}
                        onChange={(e) =>
                          setDishRecipe((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: e.target.value } : r)))
                        }
                      />
                      {dishRecipe.length > 1 && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => setDishRecipe((prev) => prev.filter((_, i) => i !== idx))}>
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="btn btn-primary">
                    {editingDishId ? (isEn ? 'Save Changes' : 'Lưu chỉnh sửa') : (isEn ? '+ Create Dish' : '+ Thêm món')}
                  </button>
                  {editingDishId && (
                    <button type="button" className="btn" onClick={resetDishForm}>
                      {isEn ? 'Cancel' : 'Hủy'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {subTab === 'INGREDIENTS' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>{isEn ? 'Ingredient Catalog' : 'Danh mục Nguyên liệu'} ({ingredients.length})</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isEn ? 'Name' : 'Tên'}</th>
                  <th>{isEn ? 'Base Unit' : 'Đơn vị gốc'}</th>
                  <th>{isEn ? 'Min Threshold' : 'Ngưỡng tối thiểu'}</th>
                  <th>{isEn ? 'Pack Units' : 'Quy cách'}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {ingredients.map((i) => (
                  <tr key={i.ingredient_id}>
                    <td>
                      <strong>{i.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{i.ingredient_id}</div>
                    </td>
                    <td><code>{i.base_unit}</code></td>
                    <td>{i.min_threshold} {i.base_unit}</td>
                    <td>{(i.pack_units || []).map((p) => `${p.name} (x${p.factor})`).join(', ') || '—'}</td>
                    <td>
                      <button type="button" className="btn btn-sm" onClick={() => startEditIngredient(i)}>
                        ✏️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>
              {editingIngId
                ? `${isEn ? 'Edit Ingredient' : 'Sửa nguyên liệu'} (${editingIngId})`
                : isEn ? 'Create Ingredient (ADMIN only)' : 'Tạo Nguyên liệu mới (Chỉ ADMIN)'}
            </h3>
            <form onSubmit={handleCreateIngredient}>
              <div className="field">
                <label>{isEn ? 'Ingredient Name' : 'Tên nguyên liệu'}</label>
                <input className="input" required value={ingName} onChange={(e) => setIngName(e.target.value)} placeholder="vd: Nước mắm Phú Quốc" />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>{isEn ? 'Base Unit (g / ml / pcs)' : 'Đơn vị gốc (g / ml / cái)'}</label>
                  <input className="input" required value={ingBaseUnit} onChange={(e) => setIngBaseUnit(e.target.value)} />
                </div>
                <div className="field">
                  <label>{isEn ? 'Min Threshold' : 'Ngưỡng cảnh báo'}</label>
                  <input type="number" min="0" className="input" value={ingMinThreshold} onChange={(e) => setIngMinThreshold(e.target.value)} />
                </div>
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>{isEn ? 'Pack Unit Name' : 'Quy cách nhập (vd: kg / chai)'}</label>
                  <input className="input" value={ingPackName} onChange={(e) => setIngPackName(e.target.value)} />
                </div>
                <div className="field">
                  <label>{isEn ? 'Factor to Base Unit' : 'Hệ số quy đổi ra đơn vị gốc'}</label>
                  <input type="number" min="1" className="input" value={ingPackFactor} onChange={(e) => setIngPackFactor(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary">
                  {editingIngId ? (isEn ? 'Save Changes' : 'Lưu chỉnh sửa') : `+ ${isEn ? 'Create Ingredient' : 'Tạo nguyên liệu'}`}
                </button>
                {editingIngId && (
                  <button type="button" className="btn" onClick={resetIngForm}>
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {subTab === 'TABLES' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>{isEn ? 'Tables' : 'Danh sách Bàn'} ({tables.length})</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{isEn ? 'Name' : 'Tên bàn'}</th>
                  <th>{isEn ? 'Area' : 'Khu vực'}</th>
                  <th>{isEn ? 'Seats' : 'Ghế'}</th>
                  <th>{isEn ? 'Status' : 'Trạng thái'}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tables.map((tb) => (
                  <tr key={tb.table_id}>
                    <td>{tb.table_id}</td>
                    <td style={{ fontWeight: 700 }}>{tb.name}</td>
                    <td>{tb.area}</td>
                    <td>{tb.seats}</td>
                    <td>
                      <span className={`badge ${tb.status === 'FREE' ? 'badge-green' : 'badge-red'}`}>{tb.status}</span>
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm" onClick={() => startEditTable(tb)}>
                        ✏️
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteTable(tb.table_id)}>
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>
              {editingTableId
                ? `${isEn ? 'Edit Table' : 'Sửa bàn'} (${editingTableId})`
                : isEn ? 'Add Table (POST /v1/tables)' : 'Tạo bàn mới (POST /v1/tables)'}
            </h3>
            <form onSubmit={handleCreateTable}>
              <div className="field">
                <label>{isEn ? 'Table Name' : 'Tên bàn'}</label>
                <input className="input" required value={newTableName} onChange={(e) => setNewTableName(e.target.value)} placeholder="vd: Bàn 9 (Phòng VIP)" />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label>{isEn ? 'Area' : 'Khu vực'}</label>
                  <input className="input" value={newTableArea} onChange={(e) => setNewTableArea(e.target.value)} />
                </div>
                <div className="field">
                  <label>{isEn ? 'Seats' : 'Số ghế'}</label>
                  <input type="number" min="1" max="20" className="input" value={newTableSeats} onChange={(e) => setNewTableSeats(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary">
                  {editingTableId ? (isEn ? 'Save Table' : 'Lưu bàn') : `+ ${isEn ? 'Add Table' : 'Thêm bàn'}`}
                </button>
                {editingTableId && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setEditingTableId(null);
                      setNewTableName('');
                    }}
                  >
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
