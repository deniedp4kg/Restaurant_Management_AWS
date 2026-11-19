import React, { useState, useEffect } from 'react';
import { CATEGORY_SHOWCASE, getSyncedPublicMenu, imageUrl } from '../data/publicMenu.js';
import { formatPrice } from '../i18n.js';
import { DishCard } from './DishCard.jsx';

export default function MenuPage({ lang, t, hash }) {
  const allDishes = getSyncedPublicMenu();

  // Đọc query ?cat=CAT_MAIN&dish=... từ hash nếu có
  const parseHashParams = () => {
    const qIdx = String(hash || '').indexOf('?');
    if (qIdx === -1) return {};
    const sp = new URLSearchParams(hash.slice(qIdx + 1));
    return { cat: sp.get('cat'), dish: sp.get('dish') };
  };

  const [activeCategory, setActiveCategory] = useState(() => {
    const { cat } = parseHashParams();
    return CATEGORY_SHOWCASE.some((c) => c.id === cat) ? cat : 'CAT_MAIN';
  });
  const [spotIndex, setSpotIndex] = useState(0);

  useEffect(() => {
    const { cat, dish } = parseHashParams();
    if (cat && CATEGORY_SHOWCASE.some((c) => c.id === cat)) {
      setActiveCategory(cat);
      const list = allDishes.filter((d) => d.category === cat);
      const foundIdx = dish ? list.findIndex((d) => d.id === dish) : 0;
      setSpotIndex(foundIdx >= 0 ? foundIdx : 0);
    }
  }, [hash]);

  const categoryDishes = allDishes.filter((d) => d.category === activeCategory);
  const safeIndex = categoryDishes.length > 0 ? Math.min(spotIndex, categoryDishes.length - 1) : 0;
  const activeDish = categoryDishes[safeIndex] || allDishes[0];

  const handleSelectCategory = (catId) => {
    setActiveCategory(catId);
    setSpotIndex(0);
  };

  const pad2 = (n) => String(n).padStart(2, '0');

  return (
    <div className="hdl-menu-page">
      {/* 1. Thanh Thẻ Danh mục (Category Tiles) có chấm tròn trạng thái giống haidilaohotpot.vn/vi/thuc-don */}
      <nav className="hdl-cat-tiles" aria-label={t.menuTitle}>
        {CATEGORY_SHOWCASE.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={`hdl-cat-tile ${isActive ? 'active' : ''}`}
              onClick={() => handleSelectCategory(cat.id)}
            >
              <span className="hdl-status-dot" />
              <img className="hdl-cat-tile-img" src={imageUrl(cat.image)} alt={cat.title[lang]} />
              <span className="hdl-cat-tile-title">{cat.title[lang]}</span>
            </button>
          );
        })}
      </nav>

      {/* 2. Sân khấu Tiêu điểm Món ăn (12-Column Dish Spotlight Stage + < 01 / 05 >) */}
      {activeDish && (
        <div className="hdl-spotlight-wrap">
          <div className="hdl-spotlight-grid">
            <div key={activeDish.id} className="hdl-spotlight-photo">
              <img src={imageUrl(activeDish.image)} alt={activeDish.name[lang]} />
            </div>

            <div>
              <h1 className="hdl-spotlight-title">{activeDish.name[lang]}</h1>

              <div className="hdl-spotlight-price-row">
                <span className="hdl-price-badge">{formatPrice(activeDish.price, lang)}</span>
                <span
                  className={`badge ${activeDish.availability === 'AVAILABLE' ? 'badge-green' : 'badge-red'}`}
                  style={{ fontSize: 13, padding: '6px 12px' }}
                >
                  {activeDish.availability === 'AVAILABLE'
                    ? `🟢 ${t.statusAvailable} (${activeDish.max_portions}/10)`
                    : `🔴 ${t.statusUnavailable}`}
                </span>
                {activeDish.tags?.includes('signature') && (
                  <span className="tag tag-signature">★ {t.tagSignature}</span>
                )}
                {activeDish.tags?.includes('spicy') && <span className="tag tag-spicy">🌶 {t.tagSpicy}</span>}
                {activeDish.tags?.includes('veg') && <span className="tag tag-veg">🌿 {t.tagVeg}</span>}
              </div>

              <p className="hdl-spotlight-desc">{activeDish.desc[lang]}</p>

              {activeDish.ingredientsText?.[lang] && (
                <div
                  style={{
                    background: '#f8f8f9',
                    border: '1px solid #e4e4e7',
                    borderRadius: 14,
                    padding: '12px 16px',
                    fontSize: 13.5,
                    color: '#3f3f46',
                  }}
                >
                  <strong style={{ color: '#111827' }}>{t.recipeLabel}</strong>{' '}
                  {activeDish.ingredientsText[lang]}
                </div>
              )}
            </div>
          </div>

          {/* Điều hướng < 01 / 05 > chuẩn Haidilao */}
          <div className="hdl-spotlight-pager">
            <button
              type="button"
              className="hdl-pager-btn"
              disabled={safeIndex <= 0}
              onClick={() => setSpotIndex((i) => Math.max(0, i - 1))}
              aria-label="Previous dish"
            >
              ‹
            </button>
            <span className="hdl-pager-count">
              {pad2(safeIndex + 1)} <span style={{ color: '#a1a1aa', margin: '0 6px' }}>/</span>{' '}
              {pad2(categoryDishes.length)}
            </span>
            <button
              type="button"
              className="hdl-pager-btn"
              disabled={safeIndex >= categoryDishes.length - 1}
              onClick={() => setSpotIndex((i) => Math.min(categoryDishes.length - 1, i + 1))}
              aria-label="Next dish"
            >
              ›
            </button>
          </div>

          <p style={{ textAlign: 'center', fontSize: 12.5, color: '#71717a', marginTop: 14 }}>
            {t.menuDisclaimer}
          </p>
        </div>
      )}

      {/* 3. Lưới đầy đủ các món trong nhóm đang chọn để khách xem toàn cảnh giá cả */}
      <section className="hdl-section" style={{ paddingTop: 12, paddingBottom: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>
            {t[`cat${activeCategory}`]} ({categoryDishes.length})
          </h2>
          <span style={{ fontSize: 13.5, color: '#71717a' }}>{t.clickToSpotlight}</span>
        </div>

        <div className="dish-grid">
          {categoryDishes.map((dish, idx) => (
            <DishCard
              key={dish.id}
              dish={dish}
              lang={lang}
              t={t}
              isActive={idx === safeIndex}
              onSelect={() => {
                setSpotIndex(idx);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
