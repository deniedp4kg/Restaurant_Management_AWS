import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../services/apiClient.js';
import { formatPrice, TEXT } from '../i18n.js';

export default function InventoryPage({ session, lang = 'vi', showToast }) {
  const t = TEXT[lang] || TEXT.vi;
  const isEn = lang === 'en';

  const [data, setData] = useState({ ingredients: [], receipts: [], counts: [], movements: [] });
  const [subTab, setSubTab] = useState('STOCK'); // STOCK | RECEIPT | COUNT | MOVEMENTS

  // Nhập kho nhiều dòng (tối đa 25 dòng theo đặc tả §4.3)
  const [receiptNote, setReceiptNote] = useState('');
  const [receiptLines, setReceiptLines] = useState([
    { ingredient_id: 'thit-bo', qty: 5, unit: 'kg', unit_price: 240000 },
  ]);

  // Kiểm kê nhiều dòng (tối đa 30 dòng theo đặc tả §4.3)
  const [countLines, setCountLines] = useState([
    { ingredient_id: 'dau-an', qty: 3.5, unit: 'chai 2L' },
  ]);
  const [dryRunResult, setDryRunResult] = useState(null);
  const [filterIngId, setFilterIngId] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const refresh = useCallback(async () => {
    try {
      const res = await api.getIngredients(session, {
        ingredient_id: filterIngId,
        from: filterFrom,
        to: filterTo,
      });
      setData(res);
    } catch (e) {
      showToast(e.message, 'err');
    }
  }, [session, filterIngId, filterFrom, filterTo, showToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addReceiptLine = () => {
    if (receiptLines.length >= 25) {
      showToast(isEn ? 'Max 25 lines per receipt.' : 'Tối đa 25 dòng mỗi phiếu nhập.', 'err');
      return;
    }
    const ing = data.ingredients[0];
    if (!ing) return;
    setReceiptLines((prev) => [
      ...prev,
      {
        ingredient_id: ing.ingredient_id,
        qty: 1,
        unit: ing.pack_units?.[0]?.name || ing.base_unit,
        unit_price: 50000,
      },
    ]);
  };

  const addCountLine = () => {
    if (countLines.length >= 30) {
      showToast(isEn ? 'Max 30 lines per stock count.' : 'Tối đa 30 dòng mỗi lần kiểm kê.', 'err');
      return;
    }
    const ing = data.ingredients[0];
    if (!ing) return;
    setCountLines((prev) => [
      ...prev,
      {
        ingredient_id: ing.ingredient_id,
        qty: 1,
        unit: ing.pack_units?.[0]?.name || ing.base_unit,
      },
    ]);
    setDryRunResult(null);
  };

  const handleReceiptSubmit = async (e) => {
    e.preventDefault();
    try {
      const rcp = await api.createReceipt(session, {
        note: receiptNote,
        items: receiptLines.map((l) => ({
          ingredient_id: l.ingredient_id,
          qty: Number(l.qty),
          unit: l.unit,
          unit_price: Number(l.unit_price),
        })),
      });
      showToast(
        `${isEn ? 'Saved receipt' : 'Đã lưu phiếu nhập'} ${rcp.receipt_id} (${formatPrice(rcp.total_vnd, lang)})`,
        'ok'
      );
      setReceiptNote('');
      refresh();
      setSubTab('STOCK');
    } catch (e2) {
      showToast(e2.message, 'err');
    }
  };

  const handleStockCount = async (dryRun) => {
    try {
      const res = await api.submitStockCount(session, {
        dryRun,
        items: countLines.map((l) => ({
          ingredient_id: l.ingredient_id,
          qty: Number(l.qty),
          unit: l.unit,
        })),
      });
      if (dryRun) {
        setDryRunResult(res.items);
        showToast(isEn ? 'Dry-run variance preview ready.' : 'Đã tính chênh lệch kiểm kê (?dry_run=true).', 'info');
      } else {
        setDryRunResult(null);
        showToast(isEn ? 'Stock count committed & updated!' : 'Đã chốt số liệu kiểm kê thực tế & cập nhật sổ kho!', 'ok');
        refresh();
        setSubTab('STOCK');
      }
    } catch (e) {
      showToast(e.message, 'err');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>{t.invTitle}</h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{t.invSub}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className={`btn btn-sm ${subTab === 'STOCK' ? 'btn-primary' : ''}`} onClick={() => setSubTab('STOCK')}>
            📊 {isEn ? 'Current Stock' : 'Tồn kho'}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'RECEIPT' ? 'btn-primary' : ''}`} onClick={() => setSubTab('RECEIPT')}>
            ➕ {isEn ? 'Receive Goods' : 'Nhập kho'}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'COUNT' ? 'btn-primary' : ''}`} onClick={() => setSubTab('COUNT')}>
            📝 {isEn ? 'Stock Count' : 'Kiểm kê (?dry_run)'}
          </button>
          <button type="button" className={`btn btn-sm ${subTab === 'MOVEMENTS' ? 'btn-primary' : ''}`} onClick={() => setSubTab('MOVEMENTS')}>
            📜 {isEn ? 'Movements & History' : 'Lịch sử & Biến động'}
          </button>
        </div>
      </div>

      {subTab === 'STOCK' && (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>{isEn ? 'Ingredient' : 'Nguyên liệu'}</th>
                <th>{isEn ? 'On Hand' : 'Tồn sổ'}</th>
                <th>{isEn ? 'Reserved' : 'Giữ chỗ'}</th>
                <th>{isEn ? 'Available' : 'Khả dụng'}</th>
                <th>{isEn ? 'Min Threshold' : 'Ngưỡng tối thiểu'}</th>
                <th>{isEn ? 'Last Price' : 'Giá nhập gần nhất'}</th>
                <th>{isEn ? 'Status' : 'Trạng thái'}</th>
              </tr>
            </thead>
            <tbody>
              {data.ingredients.map((ing) => {
                const free = Math.max(0, Number(ing.on_hand) - Number(ing.reserved || 0));
                return (
                  <tr key={ing.ingredient_id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ing.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ing.ingredient_id}</div>
                    </td>
                    <td style={{ fontWeight: 700, color: Number(ing.on_hand) < 0 ? 'var(--danger)' : 'inherit' }}>
                      {ing.on_hand} {ing.base_unit}
                    </td>
                    <td>{ing.reserved || 0} {ing.base_unit}</td>
                    <td style={{ fontWeight: 700, color: free > 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {free} {ing.base_unit}
                    </td>
                    <td>{ing.min_threshold} {ing.base_unit}</td>
                    <td>{formatPrice(ing.unit_price, lang)}/{ing.base_unit}</td>
                    <td>
                      <span
                        className={`badge ${
                          ing.status === 'IN_STOCK' ? 'badge-green' : ing.status === 'LOW' ? 'badge-amber' : 'badge-red'
                        }`}
                      >
                        {ing.status === 'IN_STOCK'
                          ? isEn ? 'IN_STOCK' : 'Đủ hàng'
                          : ing.status === 'LOW'
                          ? isEn ? 'LOW' : 'Sắp hết'
                          : isEn ? 'OUT' : 'Hết hàng (OUT)'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'RECEIPT' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>POST /v1/inventory/receipts ({receiptLines.length}/25)</h3>
            <button type="button" className="btn btn-sm" onClick={addReceiptLine}>
              + {isEn ? 'Add Line' : 'Thêm dòng'}
            </button>
          </div>
          <form onSubmit={handleReceiptSubmit}>
            {receiptLines.map((line, idx) => {
              const ingObj = data.ingredients.find((i) => i.ingredient_id === line.ingredient_id);
              return (
                <div key={idx} className="grid-4" style={{ alignItems: 'end', marginBottom: 10, paddingBottom: 10, borderBottom: '1px dashed var(--border)' }}>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>{isEn ? 'Ingredient' : 'Nguyên liệu'}</label>
                    <select
                      className="select"
                      value={line.ingredient_id}
                      onChange={(e) => {
                        const id = e.target.value;
                        const found = data.ingredients.find((i) => i.ingredient_id === id);
                        setReceiptLines((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, ingredient_id: id, unit: found?.pack_units?.[0]?.name || found?.base_unit || 'g' } : row
                          )
                        );
                      }}
                    >
                      {data.ingredients.map((i) => (
                        <option key={i.ingredient_id} value={i.ingredient_id}>
                          {i.name} ({i.on_hand} {i.base_unit})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>{isEn ? 'Qty' : 'Số lượng'}</label>
                    <input
                      type="number"
                      step="0.001"
                      min="0.001"
                      className="input"
                      value={line.qty}
                      onChange={(e) =>
                        setReceiptLines((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: e.target.value } : r)))
                      }
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>{isEn ? 'Unit' : 'Quy cách / Đơn vị'}</label>
                    <select
                      className="select"
                      value={line.unit}
                      onChange={(e) =>
                        setReceiptLines((prev) => prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)))
                      }
                    >
                      {(ingObj?.pack_units || []).map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name} (x{p.factor} {ingObj?.base_unit})
                        </option>
                      ))}
                      {ingObj && <option value={ingObj.base_unit}>{ingObj.base_unit}</option>}
                    </select>
                  </div>
                  <div className="field" style={{ marginBottom: 0, display: 'flex', gap: 8, alignItems: 'end' }}>
                    <div style={{ flex: 1 }}>
                      <label>{isEn ? 'Unit Price (VND)' : 'Đơn giá (VND)'}</label>
                      <input
                        type="number"
                        min="100"
                        step="1000"
                        className="input"
                        value={line.unit_price}
                        onChange={(e) =>
                          setReceiptLines((prev) => prev.map((r, i) => (i === idx ? { ...r, unit_price: e.target.value } : r)))
                        }
                      />
                    </div>
                    {receiptLines.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => setReceiptLines((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="field">
              <label>{isEn ? 'Receipt Note' : 'Ghi chú phiếu nhập'}</label>
              <input
                className="input"
                value={receiptNote}
                onChange={(e) => setReceiptNote(e.target.value)}
                placeholder={isEn ? 'Supplier or morning shift note...' : 'Ví dụ: Nhập bổ sung đầu ca chiều...'}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              ✓ {isEn ? 'Submit Stock Receipt' : 'Xác nhận Nhập kho & Ghi chi phí'}
            </button>
          </form>
        </div>
      )}

      {subTab === 'COUNT' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>POST /v1/inventory/counts ({countLines.length}/30)</h3>
            <button type="button" className="btn btn-sm" onClick={addCountLine}>
              + {isEn ? 'Add Line' : 'Thêm dòng'}
            </button>
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 0 }}>
            {isEn
              ? 'Supports pack unit conversion (e.g. 3.5 bottles x 2L = 7000ml). Always preview variance first.'
              : 'Hỗ trợ quy đổi đơn vị ước lượng (vd: 3.5 chai 2L = 7.000 ml). Nên bấm Xem trước chênh lệch trước khi chốt.'}
          </p>

          {countLines.map((line, idx) => {
            const ingObj = data.ingredients.find((i) => i.ingredient_id === line.ingredient_id);
            return (
              <div key={idx} className="grid-3" style={{ alignItems: 'end', marginBottom: 10 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>{isEn ? 'Ingredient' : 'Nguyên liệu'}</label>
                  <select
                    className="select"
                    value={line.ingredient_id}
                    onChange={(e) => {
                      const id = e.target.value;
                      const found = data.ingredients.find((i) => i.ingredient_id === id);
                      setCountLines((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, ingredient_id: id, unit: found?.pack_units?.[0]?.name || found?.base_unit || 'g' } : row
                        )
                      );
                      setDryRunResult(null);
                    }}
                  >
                    {data.ingredients.map((i) => (
                      <option key={i.ingredient_id} value={i.ingredient_id}>
                        {i.name} ({isEn ? 'Book' : 'Sổ'}: {i.on_hand} {i.base_unit})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>{isEn ? 'Actual Count' : 'Số lượng thực tế'}</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    className="input"
                    value={line.qty}
                    onChange={(e) => {
                      setCountLines((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: e.target.value } : r)));
                      setDryRunResult(null);
                    }}
                  />
                </div>
                <div className="field" style={{ marginBottom: 0, display: 'flex', gap: 8, alignItems: 'end' }}>
                  <div style={{ flex: 1 }}>
                    <label>{isEn ? 'Unit' : 'Đơn vị'}</label>
                    <select
                      className="select"
                      value={line.unit}
                      onChange={(e) => {
                        setCountLines((prev) => prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)));
                        setDryRunResult(null);
                      }}
                    >
                      {(ingObj?.pack_units || []).map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name} (x{p.factor} {ingObj?.base_unit})
                        </option>
                      ))}
                      {ingObj && <option value={ingObj.base_unit}>{ingObj.base_unit}</option>}
                    </select>
                  </div>
                  {countLines.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => setCountLines((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button type="button" className="btn" onClick={() => handleStockCount(true)}>
              🔍 {isEn ? 'Preview Variance (?dry_run=true)' : 'Xem trước chênh lệch (dry_run=true)'}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => handleStockCount(false)}>
              ✓ {isEn ? 'Commit Stock Count' : 'Chốt số liệu Kiểm kê'}
            </button>
          </div>

          {dryRunResult && (
            <div style={{ marginTop: 16 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{isEn ? 'Ingredient' : 'Nguyên liệu'}</th>
                    <th>{isEn ? 'Book' : 'Tồn sổ'}</th>
                    <th>{isEn ? 'Actual' : 'Thực tế'}</th>
                    <th>{isEn ? 'Variance' : 'Chênh lệch'}</th>
                    <th>{isEn ? 'Loss (VND)' : 'Thất thoát quy tiền'}</th>
                  </tr>
                </thead>
                <tbody>
                  {dryRunResult.map((r) => (
                    <tr key={r.ingredient_id}>
                      <td style={{ fontWeight: 700 }}>{r.name}</td>
                      <td>{r.book} {r.unit}</td>
                      <td>{r.actual} {r.unit}</td>
                      <td style={{ color: r.diff < 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>
                        {r.diff > 0 ? `+${r.diff}` : r.diff} {r.unit}
                      </td>
                      <td style={{ color: r.loss_vnd > 0 ? 'var(--danger)' : 'inherit', fontWeight: 700 }}>
                        {formatPrice(r.loss_vnd, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {subTab === 'MOVEMENTS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                {isEn ? 'Filter Ingredient' : 'Lọc theo nguyên liệu'}
              </label>
              <select className="select" value={filterIngId} onChange={(e) => setFilterIngId(e.target.value)}>
                <option value="">{isEn ? 'All Ingredients' : 'Tất cả nguyên liệu'}</option>
                {data.ingredients.map((i) => (
                  <option key={i.ingredient_id} value={i.ingredient_id}>
                    {i.name} ({i.ingredient_id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                {isEn ? 'From Date' : 'Từ ngày'}
              </label>
              <input type="date" className="input" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                {isEn ? 'To Date' : 'Đến ngày'}
              </label>
              <input type="date" className="input" value={filterTo} onChange={(e) => setFilterTo(e.target.value)} />
            </div>
            {(filterIngId || filterFrom || filterTo) && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setFilterIngId('');
                  setFilterFrom('');
                  setFilterTo('');
                }}
              >
                {isEn ? 'Clear Filter' : 'Xóa bộ lọc'}
              </button>
            )}
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>
                📦 {isEn ? 'Receipt History (GET /v1/inventory/receipts)' : 'Lịch sử Phiếu nhập (GET /v1/inventory/receipts)'}
              </h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{isEn ? 'Time' : 'Thời gian'}</th>
                    <th>{isEn ? 'Lines' : 'Số dòng'}</th>
                    <th>{isEn ? 'Total' : 'Tổng tiền'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.receipts.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {isEn ? 'No receipts in range.' : 'Không có phiếu nhập trong khoảng chọn.'}
                      </td>
                    </tr>
                  ) : (
                    data.receipts.map((rcp) => (
                      <tr key={rcp.receipt_id}>
                        <td style={{ fontWeight: 700 }}>{rcp.receipt_id}</td>
                        <td style={{ fontSize: 12 }}>{new Date(rcp.created_at).toLocaleString('vi-VN')}</td>
                        <td>{(rcp.items || []).length}</td>
                        <td style={{ fontWeight: 700 }}>{formatPrice(rcp.total_vnd, lang)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>
                📋 {isEn ? 'Stock Count History (GET /v1/inventory/counts)' : 'Lịch sử Kiểm kê (GET /v1/inventory/counts)'}
              </h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>{isEn ? 'Time' : 'Thời gian'}</th>
                    <th>{isEn ? 'Actor' : 'Người kiểm'}</th>
                    <th>{isEn ? 'Items' : 'Số mặt hàng'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.counts.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {isEn ? 'No stock counts yet.' : 'Chưa có đợt kiểm kê nào.'}
                      </td>
                    </tr>
                  ) : (
                    data.counts.map((cnt) => (
                      <tr key={cnt.count_id}>
                        <td style={{ fontWeight: 700 }}>{cnt.count_id}</td>
                        <td style={{ fontSize: 12 }}>{new Date(cnt.created_at).toLocaleString('vi-VN')}</td>
                        <td>{cnt.actor}</td>
                        <td>{(cnt.items || []).length}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>GET /v1/inventory/movements ({data.movements.length})</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isEn ? 'Time' : 'Thời gian'}</th>
                  <th>{isEn ? 'Ingredient' : 'Nguyên liệu'}</th>
                  <th>{isEn ? 'Type' : 'Loại'}</th>
                  <th>{isEn ? 'Delta' : 'Thay đổi'}</th>
                  <th>{isEn ? 'Actor' : 'Người thực hiện'}</th>
                  <th>{isEn ? 'Note' : 'Ghi chú'}</th>
                </tr>
              </thead>
              <tbody>
                {data.movements.map((m) => (
                  <tr key={m.movement_id}>
                    <td style={{ fontSize: 12.5 }}>{new Date(m.timestamp).toLocaleString('vi-VN')}</td>
                    <td style={{ fontWeight: 600 }}>{m.ingredient_name}</td>
                    <td>
                      <span
                        className={`badge ${
                          m.kind === 'RECEIPT' ? 'badge-green' : m.kind === 'KITCHEN_OUT' ? 'badge-red' : 'badge-blue'
                        }`}
                      >
                        {m.kind}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: m.delta_base >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {m.delta_base >= 0 ? `+${m.delta_base}` : m.delta_base} {m.unit}
                    </td>
                    <td>{m.actor}</td>
                    <td style={{ fontSize: 13 }}>{m.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
