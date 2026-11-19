import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../services/apiClient.js';
import { TEXT } from '../i18n.js';

export default function KitchenPage({ session, lang = 'vi', showToast }) {
  const t = TEXT[lang] || TEXT.vi;
  const isEn = lang === 'en';

  const [queue, setQueue] = useState([]);
  const [menuById, setMenuById] = useState({});
  const [rejectModalItem, setRejectModalItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('INGREDIENT_OUT'); // INGREDIENT_OUT | CUSTOMER_REQUEST
  const [selectedOutIds, setSelectedOutIds] = useState([]);
  const [rejectNote, setRejectNote] = useState('');

  const refreshQueue = useCallback(async () => {
    try {
      // KITCHEN chỉ gọi GET /kitchen/queue và GET /menu (khớp ma trận quyền §9, KHÔNG gọi GET /ingredients)
      const [q, menu] = await Promise.all([api.getKitchenQueue(session), api.getMenu(session, '')]);
      setQueue(q);
      setMenuById(Object.fromEntries((menu.items || []).map((m) => [m.item_id, m])));
    } catch (e) {
      showToast(e.message, 'err');
    }
  }, [session, showToast]);

  useEffect(() => {
    refreshQueue();
    const timer = setInterval(() => {
      if (!document.hidden) refreshQueue();
    }, 4000);
    const onVis = () => {
      if (!document.hidden) refreshQueue();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [refreshQueue]);

  const handleServe = async (item) => {
    try {
      await api.serveItem(session, item.bill_id, item.item_id);
      showToast(
        isEn
          ? `Served "${item.dish_name}" (${item.table_name}) & deducted stock.`
          : `Đã phục vụ "${item.dish_name}" (${item.table_name}) & trừ kho tự động.`,
        'ok'
      );
      refreshQueue();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const getRecipeForItem = (item) => {
    const menuRecipe = menuById[item.dish_id]?.recipe || [];
    const byId = Object.fromEntries(menuRecipe.map((r) => [r.ingredient_id, r]));
    const baseList = item.recipe_snapshot?.length ? item.recipe_snapshot : menuRecipe;
    return baseList.map((r) => ({
      ...r,
      name: r.name || byId[r.ingredient_id]?.name || r.ingredient_id,
      unit: r.unit || byId[r.ingredient_id]?.unit || '',
    }));
  };

  const openRejectModal = (item) => {
    const recipe = getRecipeForItem(item);
    setRejectModalItem(item);
    setRejectReason('INGREDIENT_OUT');
    setSelectedOutIds(recipe[0]?.ingredient_id ? [recipe[0].ingredient_id] : []);
    setRejectNote('');
  };

  const toggleOutIng = (ingId) => {
    setSelectedOutIds((prev) => (prev.includes(ingId) ? prev.filter((id) => id !== ingId) : [...prev, ingId]));
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalItem) return;
    try {
      const res = await api.rejectItem(session, rejectModalItem.bill_id, rejectModalItem.item_id, {
        reason: rejectReason,
        out_ingredient_ids: rejectReason === 'INGREDIENT_OUT' ? selectedOutIds : [],
        note: rejectNote,
      });
      setRejectModalItem(null);
      if (rejectReason === 'INGREDIENT_OUT') {
        const count = res.rejected_items?.length || 1;
        showToast(
          isEn
            ? `Marked out of stock: rejected ${count} affected portions & set stock to 0.`
            : `Đã báo hết nguyên liệu: từ chối ${count} phần liên quan & đưa tồn về 0.`,
          'info'
        );
      } else {
        showToast(isEn ? 'Cancelled portion per customer request.' : 'Đã hủy phần món theo yêu cầu của khách.', 'ok');
      }
      refreshQueue();
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  const getElapsedMinutes = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>{t.kitchenTitle}</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{t.kitchenSub}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="badge badge-amber" style={{ fontSize: 14, padding: '6px 14px' }}>
            {isEn ? `Pending: ${queue.length}` : `Đang chờ nấu: ${queue.length} phần`}
          </span>
          <button type="button" className="btn btn-sm" onClick={refreshQueue}>
            {t.refreshBtn}
          </button>
        </div>
      </div>

      {queue.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>✨</div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            {isEn ? 'All caught up — no pending orders!' : 'Hiện không có món nào đang chờ nấu!'}
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {queue.map((item) => {
            const mins = getElapsedMinutes(item.created_at);
            const urgent = mins >= 5;
            const recipe = getRecipeForItem(item);
            return (
              <div
                key={item.item_id}
                className="card"
                style={{
                  borderLeft: `6px solid ${urgent ? '#dc2626' : '#f59e0b'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="badge badge-blue">{item.table_name}</span>
                    <span className={`badge ${urgent ? 'badge-red' : 'badge-amber'}`}>
                      ⏱️ {mins === 0 ? (isEn ? 'Just now' : 'Vừa gửi') : `${mins} ${isEn ? 'min ago' : 'phút trước'}`}
                    </span>
                  </div>

                  <h3 style={{ margin: '4px 0', fontSize: 18 }}>{item.dish_name}</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {item.item_id} • {isEn ? 'Server' : 'Phục vụ'}: {item.ordered_by}
                  </div>

                  {item.note && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '8px 10px',
                        background: '#fef3c7',
                        borderRadius: 8,
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: '#92400e',
                      }}
                    >
                      📝 {isEn ? 'Note' : 'Ghi chú'}: {item.note}
                    </div>
                  )}

                  {recipe.length > 0 && (
                    <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--text-muted)' }}>
                      <strong>{isEn ? 'Recipe' : 'Định lượng'}:</strong>{' '}
                      {recipe.map((r) => `${r.name} (${r.qty}${r.unit || ''})`).join(', ')}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-success" style={{ flex: 1 }} onClick={() => handleServe(item)}>
                    {t.serveBtn}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => openRejectModal(item)}>
                    {t.rejectBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Từ chối / Hủy món */}
      {rejectModalItem && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ marginTop: 0 }}>
              {isEn ? 'Reject / Cancel' : 'Từ chối / Hủy phần'}: {rejectModalItem.dish_name}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {rejectModalItem.table_name} ({rejectModalItem.item_id})
            </p>
            <form onSubmit={handleConfirmReject}>
              <div className="field">
                <label>{isEn ? 'Reason' : 'Chọn lý do'}</label>
                <select className="select" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
                  <option value="INGREDIENT_OUT">
                    {isEn ? 'Ingredient Out of Stock (INGREDIENT_OUT — sets stock to 0)' : 'Hết nguyên liệu (INGREDIENT_OUT — đưa tồn kho về 0)'}
                  </option>
                  <option value="CUSTOMER_REQUEST">
                    {isEn ? 'Customer Cancelled Before Cooking (CUSTOMER_REQUEST)' : 'Khách yêu cầu hủy khi chưa làm (CUSTOMER_REQUEST)'}
                  </option>
                </select>
              </div>

              {rejectReason === 'INGREDIENT_OUT' && (
                <div className="field" style={{ background: '#fef2f2', padding: 12, borderRadius: 10 }}>
                  <label style={{ color: 'var(--danger)' }}>
                    {isEn ? 'Select out-of-stock ingredient(s) (required):' : 'Bắt buộc tích chọn nguyên liệu đã hết:'}
                  </label>
                  {getRecipeForItem(rejectModalItem).map((r) => (
                    <label
                      key={r.ingredient_id}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, marginTop: 6, cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedOutIds.includes(r.ingredient_id)}
                        onChange={() => toggleOutIng(r.ingredient_id)}
                      />
                      <span>
                        <strong>{r.name}</strong> (<code>{r.ingredient_id}</code> — {r.qty}{r.unit || ''}/phần)
                      </span>
                    </label>
                  ))}
                  <div style={{ fontSize: 12, color: '#991b1b', marginTop: 8 }}>
                    ⚠️ {isEn
                      ? 'Sets selected ingredient stock to 0, logs KITCHEN_OUT loss, and auto-rejects all queued portions using it.'
                      : 'Khi xác nhận, tồn nguyên liệu về 0, ghi thất thoát và tự động từ chối mọi món đang chờ có dùng nguyên liệu này.'}
                  </div>
                </div>
              )}

              <div className="field">
                <label>{isEn ? 'Note (optional)' : 'Ghi chú thêm (vd: thịt bị ôi / khách đổi món)'}</label>
                <input
                  className="input"
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  placeholder={isEn ? 'Enter note...' : 'Nhập ghi chú...'}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setRejectModalItem(null)}>
                  {isEn ? 'Close' : 'Đóng'}
                </button>
                <button type="submit" className="btn btn-danger">
                  {isEn ? 'Confirm Reject' : 'Xác nhận Từ chối'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
