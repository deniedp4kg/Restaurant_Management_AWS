import React, { useState } from 'react';
import { CATEGORY_SHOWCASE, getSyncedPublicMenu, imageUrl } from '../data/publicMenu.js';
import { DishCard } from './DishCard.jsx';

const PHONE = '0901234567';
const MAP_URL = 'https://maps.google.com/?q=123+Le+Loi+District+1+Ho+Chi+Minh+City';

// 5 thẻ ảnh cho hiệu ứng Bộ Bài Xòe Quạt 3D (Interactive Fanned Card Stack) giống Haidilao
const SPACE_DECK = [
  { img: 'hero.jpg', vi: 'Không gian phòng ăn ấm cúng', en: 'Cozy Lantern-Lit Dining Room' },
  { img: 'space-2.jpg', vi: 'Gian bếp mở ninh xương 12 tiếng', en: '12-Hour Broth Open Kitchen' },
  { img: 'space-1.jpg', vi: 'Góc bàn gỗ & đèn mây truyền thống', en: 'Rustic Wood & Rattan Corner' },
  { img: 'pho-bo.jpg', vi: 'Phở bò tái nước trong chuẩn vị', en: 'Signature Rare Beef Pho' },
  { img: 'bo-luc-lac.jpg', vi: 'Món nóng xào lửa lớn tại bếp', en: 'Wok-Seared Specialties' },
];

// Góc xoay & tỉ lệ thu phóng của 5 lá bài từ dưới lên trên
const FAN_TRANSFORMS = [
  'scale(0.72) rotateZ(16deg)',
  'scale(0.78) rotateZ(12deg)',
  'scale(0.84) rotateZ(8deg)',
  'scale(0.90) rotateZ(4deg)',
  'scale(0.96) rotateZ(0deg)',
];

export default function HomePage({ lang, t }) {
  const [deckOffset, setDeckOffset] = useState(0);
  const allDishes = getSyncedPublicMenu();
  const signatureDishes = allDishes.filter((d) => d.tags?.includes('signature')).slice(0, 4);

  // Xoay thứ tự bộ bài khi người dùng chạm vào
  const orderedDeck = SPACE_DECK.map((_, idx) => SPACE_DECK[(idx + deckOffset) % SPACE_DECK.length]);

  return (
    <>
      {/* 1. FULL-SCREEN HERO SECTION (Phong cách Haidilao) */}
      <section className="hdl-hero" id="home">
        <img className="hdl-hero-bg" src={imageUrl('hero.jpg')} alt={t.heroBrand} />
        <div className="hdl-hero-gradient" />
        <div className="hdl-hero-content">
          <h1>{t.heroBrand}</h1>
          <p className="hdl-hero-quote">{t.heroQuote}</p>
          <p className="hdl-hero-sub">{t.heroSub}</p>
          <div className="hdl-hero-btns">
            <a className="hdl-btn-red" href="#/menu">
              🍲 {t.ctaExploreMenu}
            </a>
            <a className="hdl-btn-ghost" href="#/visit">
              📞 {t.ctaBookNow}
            </a>
          </div>
        </div>
      </section>

      {/* 2. BRAND STORY SECTION (38% / 62% + Vòng tròn đồng tâm xoay & 4 Cột mốc đỏ) */}
      <section className="hdl-section" id="story">
        <div className="hdl-story-grid">
          <div>
            <span className="hdl-eyebrow">{t.brandStoryTag}</span>
            <h2 className="hdl-story-title">{t.storyTitle}</h2>
            <p className="hdl-story-desc">{t.storyText}</p>

            <div className="hdl-milestone-grid">
              <div className="hdl-milestone">
                <div className="hdl-milestone-icon">🔥</div>
                <div>
                  <div className="hdl-milestone-num">{t.ms1Num}</div>
                  <div className="hdl-milestone-label">{t.ms1Text}</div>
                </div>
              </div>
              <div className="hdl-milestone">
                <div className="hdl-milestone-icon">🍜</div>
                <div>
                  <div className="hdl-milestone-num">{t.ms2Num}</div>
                  <div className="hdl-milestone-label">{t.ms2Text}</div>
                </div>
              </div>
              <div className="hdl-milestone">
                <div className="hdl-milestone-icon">🌿</div>
                <div>
                  <div className="hdl-milestone-num">{t.ms3Num}</div>
                  <div className="hdl-milestone-label">{t.ms3Text}</div>
                </div>
              </div>
              <div className="hdl-milestone">
                <div className="hdl-milestone-icon">🛡️</div>
                <div>
                  <div className="hdl-milestone-num">{t.ms4Num}</div>
                  <div className="hdl-milestone-label">{t.ms4Text}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="hdl-story-visual">
            <div className="hdl-glow-orb" />
            <div className="hdl-ring-outer">
              <div className="hdl-ring-dashed" />
            </div>
            <div className="hdl-story-img-wrap">
              <img src={imageUrl('space-2.jpg')} alt={t.storyTitle} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. MENU CATALOGUE SHOWCASE ("Thực đơn của chúng tôi — Mỗi món ăn đều được chuẩn bị tỉ mỉ") */}
      <section className="hdl-section" style={{ paddingTop: 24 }}>
        <div className="hdl-center-head">
          <div className="sub">{t.ourMenuTag}</div>
          <h2>{t.ourMenuHeading}</h2>
        </div>

        <div className="hdl-catalogue-grid">
          {CATEGORY_SHOWCASE.map((cat) => (
            <a key={cat.id} className="hdl-cat-card" href={`#/menu?cat=${cat.id}`}>
              <div className="hdl-cat-card-photo">
                <img src={imageUrl(cat.image)} alt={cat.title[lang]} loading="lazy" />
              </div>
              <div>
                <h3>{cat.title[lang]}</h3>
                <p>{cat.desc[lang]}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4. SIGNATURE DISHES PREVIEW (Đồng bộ trực tiếp với tồn kho Backend) */}
      <section className="hdl-section" style={{ paddingTop: 20 }}>
        <div className="hdl-center-head">
          <div className="sub">{t.signatureTitle || (lang === 'en' ? 'Guest Favorites' : 'Món đặc trưng')}</div>
          <h2>{lang === 'en' ? 'Most-Ordered Signature Dishes' : 'Món ngon khách quen gọi nhiều nhất'}</h2>
        </div>
        <div className="dish-grid">
          {signatureDishes.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              lang={lang}
              t={t}
              onSelect={() => {
                window.location.hash = `#/menu?cat=${dish.category}&dish=${dish.id}`;
              }}
            />
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE 3D FANNED CARD STACK (Không gian & Bếp mở) */}
      <section className="hdl-section" style={{ paddingTop: 32 }}>
        <div className="hdl-space-grid">
          <div>
            <div
              className="hdl-fan-stage"
              onClick={() => setDeckOffset((prev) => (prev + 1) % SPACE_DECK.length)}
              title={t.spaceHint}
            >
              {orderedDeck.map((card, i) => (
                <div
                  key={card.img}
                  className="hdl-fan-card"
                  style={{
                    transform: FAN_TRANSFORMS[i],
                    zIndex: i + 1,
                    opacity: 0.55 + i * 0.11,
                  }}
                >
                  <img src={imageUrl(card.img)} alt={card[lang]} loading="lazy" />
                  {i === orderedDeck.length - 1 && (
                    <span className="hdl-fan-caption">
                      {card[lang]} ({((deckOffset) % SPACE_DECK.length) + 1}/{SPACE_DECK.length})
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 18, fontSize: 13.5, color: 'var(--hdl-red)', fontWeight: 700 }}>
              {t.spaceHint}
            </div>
          </div>

          <div>
            <span className="hdl-eyebrow">{t.spaceTag}</span>
            <h2 className="hdl-story-title" style={{ fontSize: 'clamp(28px, 3.2vw, 42px)' }}>
              {t.spaceHeading}
            </h2>
            <p className="hdl-story-desc">{t.spaceDesc}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a className="hdl-btn-red" href="#/menu">
                {t.ctaExploreMenu}
              </a>
              <a
                className="hdl-pill-btn"
                href="#/staff"
                style={{ border: '1.5px solid #171717', color: '#171717', height: 48, padding: '0 24px' }}
              >
                🔐 {t.navStaff}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FLOATING INGREDIENTS CTA BANNER & VISIT INFO */}
      <section className="hdl-section" id="visit" style={{ paddingTop: 24 }}>
        <div className="hdl-cta-banner">
          <div>
            <h2 className="hdl-cta-title">
              {t.ctaSectionTitle1} <span>{t.ctaSectionBrand}</span>
            </h2>
            <p className="hdl-story-desc" style={{ marginBottom: 22 }}>
              {t.ctaSectionDesc}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, marginBottom: 24 }}>
              <div>
                <strong>🕙 {t.hoursLabel}:</strong> {t.hoursValue}
              </div>
              <div>
                <strong>📍 {t.addressLabel}:</strong> {t.addressValue} —{' '}
                <a href={MAP_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--hdl-red)', fontWeight: 700 }}>
                  {t.openMap}
                </a>
              </div>
              <div>
                <strong>📞 {t.phoneLabel}:</strong>{' '}
                <a href={`tel:${PHONE}`} style={{ color: 'var(--hdl-red)', fontWeight: 800 }}>
                  090 123 4567
                </a>
              </div>
            </div>
            <a className="hdl-btn-red" href="#/menu">
              {t.ctaOrderNow}
            </a>
          </div>

          <div className="hdl-float-stage">
            <span className="hdl-float-emoji" style={{ top: '8%', left: '14%', animationDelay: '0s' }}>🌶️</span>
            <span className="hdl-float-emoji" style={{ top: '10%', right: '14%', animationDelay: '0.7s' }}>✨</span>
            <span className="hdl-float-emoji" style={{ bottom: '12%', left: '12%', animationDelay: '1.3s' }}>🥬</span>
            <span className="hdl-float-emoji" style={{ bottom: '10%', right: '16%', animationDelay: '1.9s' }}>🍄</span>
            <span className="hdl-float-emoji" style={{ top: '42%', right: '6%', animationDelay: '0.4s' }}>🥩</span>
            <img
              src={imageUrl('pho-bo.jpg')}
              alt="Signature Pho"
              style={{
                width: 240,
                height: 240,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '6px solid #ffffff',
                boxShadow: '0 20px 50px rgba(230, 0, 18, 0.22)',
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
