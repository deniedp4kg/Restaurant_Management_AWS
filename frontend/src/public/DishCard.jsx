import React, { useState } from 'react';
import { imageUrl } from '../data/publicMenu.js';
import { formatPrice } from '../i18n.js';

const CATEGORY_ICON = {
  CAT_APPETIZER: '🥗',
  CAT_MAIN: '🍜',
  CAT_DRINK: '🥤',
  CAT_DESSERT: '🍮',
};

export function DishCard({ dish, lang, t, isActive = false, onSelect }) {
  const [imageFailed, setImageFailed] = useState(false);
  const available = dish.availability !== 'UNAVAILABLE';

  return (
    <article
      className={`dish-card ${isActive ? 'active-card' : ''}`}
      onClick={() => onSelect && onSelect(dish)}
    >
      <div className="dish-photo">
        {imageFailed ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 }}>
            {CATEGORY_ICON[dish.category] || '🍲'}
          </div>
        ) : (
          <img
            src={imageUrl(dish.image)}
            alt={dish.name[lang]}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        )}
        <span
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            padding: '3px 10px',
            borderRadius: 999,
            fontSize: 11.5,
            fontWeight: 700,
            background: available ? 'rgba(21, 128, 61, 0.92)' : 'rgba(185, 28, 28, 0.92)',
            color: '#fff',
          }}
        >
          {available ? t.statusAvailable : t.statusUnavailable}
        </span>
      </div>

      <div className="dish-body">
        <div className="dish-head">
          <h3>{dish.name[lang]}</h3>
          <span className="dish-price">{formatPrice(dish.price, lang)}</span>
        </div>
        <p>{dish.desc[lang]}</p>
        <div className="dish-tags">
          {dish.tags?.includes('signature') && <span className="tag tag-signature">★ {t.tagSignature}</span>}
          {dish.tags?.includes('spicy') && <span className="tag tag-spicy">🌶 {t.tagSpicy}</span>}
          {dish.tags?.includes('veg') && <span className="tag tag-veg">🌿 {t.tagVeg}</span>}
        </div>
      </div>
    </article>
  );
}
