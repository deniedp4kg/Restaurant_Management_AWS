import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../services/apiClient.js';
import { formatPrice, TEXT } from '../i18n.js';

export default function FloorPlanPage({ session, lang = 'vi', showToast }) {
  const t = TEXT[lang] || TEXT.vi;
  const isEn = lang === 'en';

  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [menuData, setMenuData] = useState({ categories: [], items: [] });
  const [activeCategory, setActiveCategory] = useState('');
  const [cart, setCart] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [closedBillsToday, setClosedBillsToday] = useState([]);
  const [guestCount, setGuestCount] = useState(2);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeUnpaid, setCloseUnpaid] = useState(false);
  const [closeNote, setCloseNote] = useState('');
  const [receiptText, setReceiptText] = useState('');

  const canReception = session.roles.includes('ADMIN') || session.roles.includes('RECEPTION');
  const canWaiter = session.roles.includes('ADMIN') || session.roles.includes('WAITER');

  const refreshData = useCallback(async () => {
    try {
      // Chỉ gọi đúng các endpoint mà vai trò hiện tại được phép (tránh 403 RBAC_DENIED giả)
      const [tblList, menu, alertList, closedList] = await Promise.all([
        api.getTables(session),
        canWaiter ? api.getMenu(session, '') : Promise.resolve({ categories: [], items: [] }),
        canWaiter ? api.getAlerts(session) : Promise.resolve([]),
        canReception ? api.getClosedBills(session) : Promise.resolve([]),
      ]);
      setTables(tblList);
      setMenuData(menu);
      setAlerts(alertList);
      setClosedBillsToday(closedList);
      if (!selectedTableId && tblList.length > 0) {
        const occupied = tblList.find((tb) => tb.status === 'OCCUPIED');
        setSelectedTableId((occupied || tblList[0]).table_id);
      }
    } catch (e) {
      showToast(e.message, 'err');
    }
  }, [session, canWaiter, canReception, selectedTableId, showToast]);

  useEffect(() => {
    refreshData();
    const timer = setInterval(() => {
      if (!document.hidden) refreshData();
    }, 12000); // Polling 12s theo đặc tả mục 3 (10-15s), tạm dừng khi ẩn tab
    const onVis = () => {
      if (!document.hidden) refreshData();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [refreshData]);

  const selectedTable = tables.find((tb) => tb.table_id === selectedTableId) || null;
  const activeBill = selectedTable?.bill || null;

  useEffect(() => {
    setReceiptText('');
  }, [selectedTableId]);

  const totalCartPortions = Object.values(cart).reduce((sum, c) => sum + c.qty, 0);

  const adjustCartQty = (dish, delta) => {
    setCart((prev) => {
      const curr = prev[dish.item_id]?.qty || 0;
      const next = curr + delta;
      if (next <= 0) {
        const clone = { ...prev };
        delete clone[dish.item_id];
        return clone;
      }
      const otherTotal = Object.values(prev).reduce((s, c) => (c.dish.item_id === dish.item_id ? s : s + c.qty), 0);
      if (otherTotal + next > 10) {
        showToast(
          isEn ? 'Maximum 10 portions per kitchen request.' : 'Mỗi lần gửi bếp tối đa 10 phần (giới hạn giao dịch DynamoDB).',
          'err'
        );
        return prev;
      }
      if (next > dish.max_portions) {
        showToast(
          isEn
            ? `Only ${dish.max_portions} portions available for "${dish.name}".`
            : `Món "${dish.name}" hiện chỉ đủ nguyên liệu tối đa ${dish.max_portions} phần.`,
          'err'
        );
        return prev;
      }
      return {
        ...prev,
        [dish.item_id]: { dish, qty: next, note: prev[dish.item_id]?.note || '' },
      };
    });
  };

  const handleOpenTable = async () => {
    if (!selectedTable) return;
    try {
      await api.openBill(session, { table_id: selectedTable.table_id, guest_count: guestCount });
      showToast(
        isEn ? `Opened bill for ${selectedTable.name}.` : `Đã mở bill cho ${selectedTable.name} (${guestCount} khách).`,
        'ok'
      );
      refreshData();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const handleSendOrder = async () => {
    if (!activeBill) return;
    const items = Object.values(cart).map((c) => ({
      dish_id: c.dish.item_id,
      qty: c.qty,
      note: c.note,
    }));
    if (items.length === 0) return;
    try {
      const res = await api.addBillItems(session, activeBill.bill_id, items);
      setCart({});
      showToast(
        isEn ? `Sent ${res.items.length} portions to kitchen!` : `Đã gửi ${res.items.length} phần món xuống bếp!`,
        'ok'
      );
      refreshData();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const handleAckAlert = async (al) => {
    try {
      await api.ackAlert(session, al.bill_id, al.item_id, al.alert_id);
      refreshData();
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const handleToggleReceiptText = async () => {
    if (!activeBill) return;
    if (receiptText) {
      setReceiptText('');
      return;
    }
    try {
      const txt = await api.getBillReceiptText(session, activeBill.bill_id);
      setReceiptText(txt);
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  const handleConfirmCloseBill = async (e) => {
    e.preventDefault();
    if (!activeBill) return;
    try {
      const res = await api.closeBill(session, activeBill.bill_id, {
        unpaid: closeUnpaid,
        note: closeNote,
      });
      setShowCloseModal(false);
      setCloseUnpaid(false);
      setCloseNote('');
      showToast(
        `${isEn ? 'Bill closed' : 'Đã đóng bill'} (${res.outcome}) — ${formatPrice(res.total, lang)}`,
        'ok'
      );
      refreshData();
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  // Gom nhóm các phần món theo line_id
  const groupedBillLines = (() => {
    if (!activeBill?.items) return [];
    const map = {};
    for (const it of activeBill.items) {
      const key = `${it.line_id}_${it.status}_${it.reason || ''}`;
      if (!map[key]) {
        map[key] = { ...it, count: 0, subtotal: 0 };
      }
      map[key].count += 1;
      if (it.status === 'SERVED') map[key].subtotal += Number(it.price || 0);
    }
    return Object.values(map);
  })();

  const pendingOrderedCount = (activeBill?.items || []).filter((i) => i.status === 'ORDERED').length;
  const filteredMenu = menuData.items.filter((m) => !activeCategory || m.category_id === activeCategory);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Thanh thông báo từ Bếp cho Phục vụ */}
      {canWaiter && alerts.length > 0 && (
        <div className="card" style={{ background: '#fff7ed', borderColor: '#fdba74' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ color: '#9a3412' }}>
              🔔 {isEn ? `Kitchen Alerts (${alerts.length})` : `Thông báo mới từ Bếp (${alerts.length})`}
            </strong>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {isEn ? 'Auto-polls every 12s' : 'Tự cập nhật mỗi 12 giây'}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {alerts.map((al) => (
              <div
                key={al.alert_id || `${al.bill_id}-${al.item_id}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  background: '#fff',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: `1px solid ${al.type === 'ITEM_REJECTED' ? '#fca5a5' : '#86efac'}`,
                }}
              >
                <div>
                  <span className={`badge ${al.type === 'ITEM_REJECTED' ? 'badge-red' : 'badge-green'}`} style={{ marginRight: 8 }}>
                    {al.type === 'ITEM_REJECTED'
                      ? isEn ? 'REJECTED' : 'BẾP TỪ CHỐI'
                      : isEn ? 'SERVED' : 'ĐÃ NẤU XONG'}
                  </span>
                  <span style={{ fontWeight: 600 }}>{al.message}</span>
                </div>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAckAlert(al)}>
                  ✓ {isEn ? 'Acknowledge' : 'Đã biết (Ack)'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sơ đồ bàn */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 19 }}>{t.floorTitle}</h2>
            <p style={{ margin: '2px 0 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{t.floorSub}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="badge badge-green">
              🟢 {t.tableFree} ({tables.filter((tb) => tb.status === 'FREE').length})
            </span>
            <span className="badge badge-red">
              🔴 {t.tableOccupied} ({tables.filter((tb) => tb.status === 'OCCUPIED').length})
            </span>
            <button type="button" className="btn btn-sm" onClick={refreshData}>
              {t.refreshBtn}
            </button>
          </div>
        </div>

        <div className="grid-tables">
          {tables.map((tb) => {
            const isSelected = tb.table_id === selectedTableId;
            return (
              <button
                key={tb.table_id}
                type="button"
                onClick={() => setSelectedTableId(tb.table_id)}
                className={`table-tile ${tb.status === 'FREE' ? 'free' : 'occupied'} ${isSelected ? 'selected' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{tb.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {tb.area || ''} {tb.seats ? `• ${tb.seats} ${isEn ? 'seats' : 'chỗ'}` : ''}
                    </div>
                  </div>
                  <span className={`badge ${tb.status === 'FREE' ? 'badge-green' : 'badge-red'}`}>
                    {tb.status === 'FREE' ? t.tableFree : t.tableOccupied}
                  </span>
                </div>

                <div style={{ marginTop: 14 }}>
                  {tb.status === 'FREE' ? (
                    <div style={{ fontSize: 13, color: '#166534', fontWeight: 600 }}>
                      {isEn ? 'Ready for guests' : 'Sẵn sàng đón khách'}
                    </div>
                  ) : (
                    <>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#991b1b' }}>{formatPrice(tb.served_total, lang)}</div>
                      <div style={{ fontSize: 12, color: '#7f1d1d', marginTop: 2 }}>
                        {tb.guest_count || 1} {isEn ? 'guests' : 'khách'} • {isEn ? 'Cooking' : 'Chờ bếp'}: {tb.ordered_count} • {isEn ? 'Served' : 'Đã ra'}: {tb.served_count}
                      </div>
                      {(tb.flags?.has_rejected || tb.flags?.has_served) && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                          {tb.flags.has_rejected && (
                            <span className="badge badge-red" style={{ fontSize: 11 }}>
                              ⚠️ {isEn ? 'Item Rejected' : 'Có món từ chối'}
                            </span>
                          )}
                          {tb.flags.has_served && (
                            <span className="badge badge-green" style={{ fontSize: 11 }}>
                              🔔 {isEn ? 'Ready to Serve' : 'Món mới ra'}
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chi tiết bàn đang chọn */}
      {selectedTable && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Cột trái: Bill hiện tại của bàn */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0 }}>{selectedTable.name}</h3>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {activeBill
                    ? `${isEn ? 'Bill ID' : 'Mã bill'}: ${activeBill.bill_id} • ${activeBill.guest_count} ${isEn ? 'guests' : 'khách'}`
                    : isEn ? 'Table is free' : 'Bàn đang trống'}
                </div>
              </div>
              {activeBill && (
                <button type="button" className="btn btn-sm" onClick={handleToggleReceiptText}>
                  {t.printReceiptBtn}
                </button>
              )}
            </div>

            {selectedTable.status === 'FREE' ? (
              <div style={{ background: 'var(--surface-alt)', padding: 16, borderRadius: 12 }}>
                <p style={{ marginTop: 0, fontSize: 14 }}>
                  {canReception
                    ? isEn ? 'Enter guest count and click Open Table:' : 'Nhập số lượng khách và bấm "Mở bàn" để bắt đầu phục vụ:'
                    : isEn ? 'Table is free. Ask Reception (RECEPTION) to open a bill first.' : 'Bàn đang trống. Vui lòng nhờ Lễ tân (RECEPTION) mở bàn trước khi đặt món.'}
                </p>
                {canReception && (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      className="input"
                      style={{ width: 110 }}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                    />
                    <button type="button" className="btn btn-primary" onClick={handleOpenTable}>
                      {t.openTableBtn}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {receiptText && (
                  <pre className="code-block" style={{ marginBottom: 14, color: '#e2e8f0' }}>
                    {receiptText}
                  </pre>
                )}

                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{isEn ? 'Dish' : 'Món đã gọi'}</th>
                      <th>{isEn ? 'Qty' : 'SL'}</th>
                      <th>{isEn ? 'Status' : 'Trạng thái'}</th>
                      <th>{isEn ? 'Amount' : 'Thành tiền'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedBillLines.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          {isEn ? 'No items ordered yet.' : 'Chưa có món nào được gửi bếp.'}
                        </td>
                      </tr>
                    ) : (
                      groupedBillLines.map((line, idx) => (
                        <tr key={idx}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{line.dish_name}</div>
                            {line.note && (
                              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                {isEn ? 'Note' : 'Ghi chú'}: {line.note}
                              </div>
                            )}
                            {line.reason && (
                              <div style={{ fontSize: 12, color: 'var(--danger)' }}>
                                {isEn ? 'Reason' : 'Lý do'}: {line.reason === 'INGREDIENT_OUT' ? (isEn ? 'Out of ingredient' : 'Hết nguyên liệu') : (isEn ? 'Customer request' : 'Khách yêu cầu')}
                              </div>
                            )}
                          </td>
                          <td>x{line.count}</td>
                          <td>
                            <span
                              className={`badge ${
                                line.status === 'SERVED'
                                  ? 'badge-green'
                                  : line.status === 'REJECTED'
                                  ? 'badge-red'
                                  : 'badge-amber'
                              }`}
                            >
                              {line.status === 'SERVED'
                                ? isEn ? 'Served' : 'Đã phục vụ'
                                : line.status === 'REJECTED'
                                ? isEn ? 'Rejected' : 'Từ chối'
                                : isEn ? 'Cooking' : 'Đang nấu'}
                            </span>
                          </td>
                          <td style={{ fontWeight: 700 }}>{line.status === 'SERVED' ? formatPrice(line.subtotal, lang) : '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 14,
                    borderTop: '1px dashed var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {isEn ? 'Billed on SERVED portions only' : 'Chỉ tính tiền các phần Đã phục vụ (SERVED)'}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
                      {isEn ? 'Total' : 'Tổng bill'}: {formatPrice(selectedTable.served_total, lang)}
                    </div>
                  </div>
                  {canReception && (
                    <button type="button" className="btn btn-success" onClick={() => setShowCloseModal(true)}>
                      {t.closeBillBtn}
                    </button>
                  )}
                </div>
                {pendingOrderedCount > 0 && (
                  <div style={{ marginTop: 8, fontSize: 13, color: '#b45309' }}>
                    ⚠️ {isEn
                      ? `${pendingOrderedCount} portions are still ORDERED. Cannot close bill until kitchen resolves them.`
                      : `Còn ${pendingOrderedCount} món đang chờ bếp. Hệ thống sẽ chặn đóng bill (409 PENDING_ITEMS) cho đến khi bếp xử lý xong.`}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Cột phải: Thực đơn gọi món (WAITER/ADMIN) hoặc Bill đã đóng hôm nay (RECEPTION) */}
          {canWaiter ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h3 style={{ margin: 0 }}>📋 {isEn ? 'Order Menu' : 'Thực đơn gọi món'}</h3>
                <span className="badge badge-blue">
                  {isEn ? 'Selected' : 'Đã chọn'}: {totalCartPortions}/10 {isEn ? 'portions' : 'phần'}
                </span>
              </div>

              {!activeBill ? (
                <div style={{ padding: 16, background: 'var(--surface-alt)', borderRadius: 10, fontSize: 14, color: 'var(--text-muted)' }}>
                  {isEn ? 'Select an occupied table to place orders.' : 'Hãy chọn một bàn đang có khách (hoặc nhờ Lễ tân mở bàn) để đặt món.'}
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${activeCategory === '' ? 'btn-primary' : ''}`}
                      onClick={() => setActiveCategory('')}
                    >
                      {t.catAll}
                    </button>
                    {menuData.categories.map((cat) => (
                      <button
                        key={cat.category_id}
                        type="button"
                        className={`btn btn-sm ${activeCategory === cat.category_id ? 'btn-primary' : ''}`}
                        onClick={() => setActiveCategory(cat.category_id)}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto' }}>
                    {filteredMenu.map((dish) => {
                      const qty = cart[dish.item_id]?.qty || 0;
                      const unavailable = dish.availability !== 'AVAILABLE';
                      return (
                        <div
                          key={dish.item_id}
                          style={{
                            border: '1px solid var(--border)',
                            borderRadius: 12,
                            padding: 12,
                            background: unavailable ? '#f9fafb' : '#fff',
                            opacity: unavailable ? 0.65 : 1,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {dish.image && (
                                <img
                                  src={`./images/${dish.image}`}
                                  alt={dish.name}
                                  style={{ width: 54, height: 54, borderRadius: 10, objectFit: 'cover', flexShrink: 0, background: '#f1e6d7' }}
                                />
                              )}
                              <div>
                                <div style={{ fontWeight: 700 }}>{isEn && dish.name_en ? dish.name_en : dish.name}</div>
                                <div style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 700 }}>
                                  {formatPrice(dish.price, lang)}{' '}
                                  <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
                                    • {unavailable
                                      ? isEn ? 'Unavailable' : 'Hết nguyên liệu'
                                      : `${isEn ? 'Max' : 'Tối đa'} ${dish.max_portions} ${isEn ? 'portions' : 'phần'}`}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button
                                type="button"
                                className="btn btn-sm"
                                disabled={unavailable || qty <= 0}
                                onClick={() => adjustCartQty(dish, -1)}
                              >
                                −
                              </button>
                              <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                disabled={unavailable || qty >= dish.max_portions}
                                onClick={() => adjustCartQty(dish, 1)}
                              >
                                +
                              </button>
                            </div>
                          </div>
                          {qty > 0 && (
                            <input
                              className="input"
                              style={{ marginTop: 8, padding: '6px 10px', fontSize: 13 }}
                              placeholder={isEn ? 'Kitchen note (e.g. no scallions)...' : 'Ghi chú cho bếp (vd: ít hành, không cay)...'}
                              value={cart[dish.item_id]?.note || ''}
                              onChange={(e) =>
                                setCart((prev) => ({
                                  ...prev,
                                  [dish.item_id]: { ...prev[dish.item_id], note: e.target.value },
                                }))
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {totalCartPortions > 0 && (
                    <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div>
                        <strong>{totalCartPortions} {isEn ? 'portions' : 'phần'}</strong> •{' '}
                        <strong>
                          {formatPrice(Object.values(cart).reduce((s, c) => s + c.dish.price * c.qty, 0), lang)}
                        </strong>
                      </div>
                      <button type="button" className="btn btn-primary" onClick={handleSendOrder}>
                        {t.sendKitchenBtn}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* Cột phải cho RECEPTION: Lịch sử bill đóng hôm nay (GET /bills?status=CLOSED) */
            <div className="card">
              <h3 style={{ marginTop: 0 }}>🧾 {isEn ? "Today's Closed Bills" : 'Bill đã đóng hôm nay (Lễ tân)'}</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{isEn ? 'Bill' : 'Mã Bill'}</th>
                    <th>{isEn ? 'Table' : 'Bàn'}</th>
                    <th>{isEn ? 'Outcome' : 'Kết quả'}</th>
                    <th>{isEn ? 'Total' : 'Tổng'}</th>
                  </tr>
                </thead>
                <tbody>
                  {closedBillsToday.map((b) => (
                    <tr key={b.bill_id}>
                      <td style={{ fontWeight: 700 }}>{b.bill_id}</td>
                      <td>{b.table_name}</td>
                      <td>
                        <span className={`badge ${b.outcome === 'PAID' ? 'badge-green' : b.outcome === 'UNPAID' ? 'badge-red' : 'badge-gray'}`}>
                          {b.outcome}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>{formatPrice(b.total || 0, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal Đóng Bill (PAID / UNPAID / EMPTY) */}
      {showCloseModal && activeBill && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ marginTop: 0 }}>
              {isEn ? 'Close Bill' : 'Đóng Bill'} — {activeBill.table_name}
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
              {isEn ? 'Served total: ' : 'Tổng tiền các món đã phục vụ: '}
              <strong>{formatPrice(selectedTable?.served_total || 0, lang)}</strong>
              {(selectedTable?.served_total || 0) === 0 && ' (EMPTY)'}
            </p>
            <form onSubmit={handleConfirmCloseBill}>
              {(selectedTable?.served_total || 0) > 0 && (
                <div className="field" style={{ background: '#fef2f2', padding: 12, borderRadius: 10 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={closeUnpaid}
                      onChange={(e) => setCloseUnpaid(e.target.checked)}
                    />
                    <span style={{ color: 'var(--danger)' }}>
                      {isEn ? 'Flag as UNPAID (customer walked out without paying)' : 'Đóng bill với cờ Khách bỏ về / Không trả tiền (UNPAID)'}
                    </span>
                  </label>
                </div>
              )}

              <div className="field">
                <label>
                  {isEn ? 'Note ' : 'Ghi chú '}
                  {closeUnpaid ? (isEn ? '(Required)' : '(Bắt buộc theo quy định chống thất thoát)') : isEn ? '(Optional)' : '(Tùy chọn)'}
                </label>
                <textarea
                  className="textarea"
                  rows={3}
                  required={closeUnpaid}
                  value={closeNote}
                  onChange={(e) => setCloseNote(e.target.value)}
                  placeholder={closeUnpaid ? (isEn ? 'Explain unpaid reason...' : 'Ghi rõ lý do khách không trả tiền để Admin đối soát...') : ''}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn" onClick={() => setShowCloseModal(false)}>
                  {isEn ? 'Cancel' : 'Hủy'}
                </button>
                <button type="submit" className={`btn ${closeUnpaid ? 'btn-danger' : 'btn-success'}`}>
                  {closeUnpaid
                    ? isEn ? 'Confirm UNPAID Close' : 'Xác nhận Đóng Bill UNPAID'
                    : isEn ? 'Confirm PAID & Free Table' : 'Xác nhận Đã thu tiền & Đóng bàn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
