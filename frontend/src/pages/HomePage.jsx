import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  PackageCheck,
  CreditCard,
  Headset,
  RotateCcw,
} from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ui/ProductCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { referenceImages } from '../utils/referenceImages';

const slides = [
  {
    id: 1,
    eyebrow: 'SALE UP TO 30% OFF',
    titleRegular: 'Make People',
    titleItalic: 'Merry',
    sub: 'Flacio helps you discover the best plants for your space, delivers them to your door and helps you look after them.',
    btn1: { label: 'Shop indoor', href: '/shop?category=Indoor%20Plants' },
    btn2: { label: 'Shop outdoor', href: '/shop?category=Outdoor%20Plants' },
    bg: referenceImages.hero[1],
    bgPos: 'center bottom',
  },
  {
    id: 2,
    eyebrow: 'SALE UP TO 30% OFF',
    titleRegular: 'Plants',
    titleItalic: 'made easy',
    sub: 'Flacio helps you discover the best plants for your space, delivers them to your door and helps you look after them.',
    btn1: { label: 'Shop indoor', href: '/shop?category=Indoor%20Plants' },
    btn2: { label: 'Shop outdoor', href: '/shop?category=Outdoor%20Plants' },
    bg: referenceImages.hero[2],
    bgPos: 'center 35%',
  },
  {
    id: 3,
    eyebrow: 'SALE UP TO 30% OFF',
    titleRegular: 'Gifts We',
    titleItalic: 'Love',
    sub: 'Flacio helps you discover the best plants for your space, delivers them to your door and helps you look after them.',
    btn1: { label: 'Shop indoor', href: '/shop?category=Indoor%20Plants' },
    btn2: { label: 'Shop outdoor', href: '/shop?category=Outdoor%20Plants' },
    bg: referenceImages.hero[0],
    bgPos: 'center center',
  },
];

const catCards = [
  {
    label: 'New Arrivals',
    img: referenceImages.promo[0],
    to: '/shop?sort=newest',
  },
  {
    label: 'Gift Green',
    img: referenceImages.promo[1],
    to: '/shop',
  },
  {
    label: 'Home Grown',
    img: referenceImages.promo[2],
    to: '/shop?category=Indoor%20Plants',
  },
];

const QualityBadgeIcon = () => (
  <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 3.5l2.1 1.6 2.6-.3 1.2 2.4 2.5.8-.1 2.6 1.9 1.8-1.2 2.3.8 2.5-2.1 1.5-.4 2.6-2.5.4-1.6 2.1-2.5-.8-2.4 1.3-1.7-1.9-2.6-.3-.5-2.6-2.2-1.4.7-2.5-1.3-2.3 1.8-1.9-.2-2.6 2.4-.9 1.1-2.4 2.6.2L16 3.5z" />
    <path d="M16 9.5l1.5 3.1 3.4.5-2.45 2.4.58 3.4L16 17.3l-3.03 1.6.58-3.4-2.45-2.4 3.4-.5L16 9.5z" />
    <path d="M12.2 21.8l-1.7 6.4 3.5-2 2 2.4.2-4.6" />
    <path d="M19.8 21.8l1.7 6.4-3.5-2-2 2.4-.2-4.6" />
  </svg>
);

const DeliveryHeartIcon = () => (
  <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 13h13v9.5h-13z" />
    <path d="M17.5 15.5h5.2l3.3 3.5v3.5h-8.5" />
    <circle cx="9.5" cy="23.5" r="2.2" fill="#21442c" />
    <circle cx="22.5" cy="23.5" r="2.2" fill="#21442c" />
    <path d="M11 10.6c-1.5-1.2-3-2.5-3-4.1a2 2 0 0 1 3-1.7 2 2 0 0 1 3 1.7c0 1.6-1.5 2.9-3 4.1z" fill="#21442c" />
  </svg>
);

const PottedPlantIcon = () => (
  <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#ffffff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.5 18.5h11l-1.6 9h-7.8l-1.6-9z" />
    <path d="M9.5 16.5h13v2h-13z" />
    <path d="M16 16.5V7" />
    <path d="M16 12.5c-3.5-.4-5.5-2.4-6-5.5 3.3.3 5.4 2.2 6 5.5z" />
    <path d="M16 12.5c3.5-.4 5.5-2.4 6-5.5-3.3.3-5.4 2.2-6 5.5z" />
    <path d="M16 10.5c-1.8-2.6-1.8-4.7 0-6.8 1.8 2.1 1.8 4.2 0 6.8z" />
  </svg>
);

const perks = [
  {
    icon: <QualityBadgeIcon />,
    title: 'Unbeatable quality',
    desc: 'Greater productivity and relaxation',
  },
  {
    icon: <DeliveryHeartIcon />,
    title: 'Delivery to your door',
    desc: 'Better mental wellbeing and happiness',
  },
  {
    icon: <PottedPlantIcon />,
    title: 'Bring nature into your life',
    desc: 'Greater productivity and relaxation',
  },
];

const storeBenefits = [
  { Icon: PackageCheck, title: 'Free delivery', description: 'For all orders above $45' },
  { Icon: CreditCard, title: 'Secure payments', description: 'Confidence on all your devices' },
  { Icon: Headset, title: 'Top-notch support', description: 'sayhello&flacio.com' },
  { Icon: RotateCcw, title: '180 Days Return', description: '180 Days Return' },
];

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [productTab, setProductTab] = useState('rating');
  const [loading, setLoading] = useState(true);
  const [collectionError, setCollectionError] = useState('');
  const [email, setEmail] = useState('');
  const [subDone, setSubDone] = useState(false);
  const [submittingEmail, setSubmittingEmail] = useState(false);

  const nextSlide = useCallback(() => setCurrentSlide((c) => (c + 1) % slides.length), []);
  const prevSlide = () => setCurrentSlide((c) => (c - 1 + slides.length) % slides.length);

  useEffect(() => {
    const timer = setInterval(nextSlide, 4000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const fetchProductSections = useCallback(async () => {
    setLoading(true);
    setCollectionError('');
    try {
      const getWithRetry = async (url) => {
        let lastError;
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            return await api.get(url);
          } catch (error) {
            lastError = error;
            if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
          }
        }
        throw lastError;
      };
      const [ratingResult, bestsellerResult] = await Promise.allSettled([
        getWithRetry('/products?sort=rating&limit=8'),
        getWithRetry('/products?bestseller=true&sort=popularity&limit=8'),
      ]);
      const ranked = ratingResult.status === 'fulfilled' ? ratingResult.value.data.products || [] : [];
      const bestSelling = bestsellerResult.status === 'fulfilled' ? bestsellerResult.value.data.products || [] : [];

      setFeatured(ranked.length ? ranked : [...bestSelling].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)));
      const bestIds = new Set(bestSelling.map((product) => product._id));
      const reliableBestSelling = bestsellerResult.status === 'fulfilled'
        ? [...bestSelling, ...ranked.filter((product) => !bestIds.has(product._id))].slice(0, 8)
        : ranked.filter((product) => product.isBestSeller).slice(0, 8);
      setBestsellers(reliableBestSelling);

      if (ratingResult.status === 'rejected' || bestsellerResult.status === 'rejected') {
        setCollectionError(ranked.length || bestSelling.length
          ? 'One product collection could not load. Try again to refresh it.'
          : 'Product collections could not load. Make sure the backend and MySQL are running, then try again.');
      }
    } catch {
      setFeatured([]);
      setBestsellers([]);
      setCollectionError('Product collections could not load. Make sure the backend and MySQL are running, then try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProductSections(); }, [fetchProductSections]);

  const slide = slides[currentSlide];
  const visibleProducts = productTab === 'rating' ? featured : bestsellers;
  const newsletterSection = (
    <section className="home-newsletter" aria-labelledby="home-newsletter-title">
      <div className="home-newsletter-inner">
        <h2 id="home-newsletter-title">
          Sign Up To <em>Our Newsletter</em>
        </h2>
        <p>Stay up to date on the latest news with our carefully curated newsletters.</p>

        {subDone ? (
          <p className="home-newsletter-success" role="status">
            Thank you for subscribing — welcome to Flacio.
          </p>
        ) : (
          <form
            className="home-newsletter-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!email.trim()) return;
              setSubmittingEmail(true);
              try {
                await api.post('/newsletter', { email: email.trim() });
                setSubDone(true);
                setEmail('');
              } catch {
                // No popup toast shown.
              } finally {
                setSubmittingEmail(false);
              }
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address..."
              aria-label="Email address"
              required
            />
            <button type="submit" disabled={submittingEmail}>
              {submittingEmail ? 'Submitting…' : 'Submit'}
            </button>
          </form>
        )}
      </div>
    </section>
  );

  return (
    <div style={{ backgroundColor: '#ffffff' }}>
      {/* ===== FULL-BLEED EDITORIAL HERO ===== */}
      <section
        className="home-hero"
        style={{
          position: 'relative',
          height: 'clamp(700px, 56vw, 880px)',
          minHeight: '680px',
          overflow: 'hidden',
          backgroundColor: '#9c9a86',
        }}
      >
        {slides.map((s, idx) => (
          <div
            key={s.id}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${s.bg})`,
              backgroundSize: 'cover',
              backgroundPosition: s.bgPos,
              opacity: idx === currentSlide ? 1 : 0,
              transform: idx === currentSlide ? 'scale(1)' : 'scale(1.03)',
              transition: 'opacity 0.9s ease, transform 1.2s ease',
            }}
          />
        ))}

        {/* Subtle Scrim for Crisp White Copy Contrast */}
        <div
          className="home-hero-content"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to bottom, rgba(0, 0, 0, 0.08) 0%, rgba(0, 0, 0, 0.02) 45%, rgba(0, 0, 0, 0.14) 100%)',
          }}
        />

        {/* Centered Editorial Copy */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            height: '100%',
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '150px 24px 140px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '12px',
              fontWeight: 500,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.95)',
              marginBottom: '14px',
            }}
          >
            {slide.eyebrow}
          </p>

          <h1
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(3.1rem, 6.2vw, 5.4rem)',
              fontWeight: 400,
              color: '#ffffff',
              lineHeight: 1.08,
              marginBottom: '18px',
              textShadow: '0 2px 18px rgba(0, 0, 0, 0.12)',
            }}
          >
            {slide.titleRegular}{' '}
            <em style={{ fontStyle: 'italic', fontWeight: 400 }}>{slide.titleItalic}</em>
          </h1>

          <p
            style={{
              fontSize: 'clamp(14px, 1.2vw, 15.5px)',
              color: 'rgba(255, 255, 255, 0.94)',
              maxWidth: '510px',
              lineHeight: 1.65,
              marginBottom: '34px',
            }}
          >
            {slide.sub}
          </p>

          <div
            className="home-hero-actions"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '20px',
              flexWrap: 'wrap',
            }}
          >
            <Link
              to={slide.btn1.href}
              style={{
                minWidth: '185px',
                padding: '15px 32px',
                backgroundColor: '#ffffff',
                color: '#1a1a1a',
                fontSize: '13.5px',
                fontWeight: 500,
                letterSpacing: '0.02em',
                textAlign: 'center',
                textDecoration: 'none',
                transition: 'background-color 0.2s ease, transform 0.2s ease',
              }}
            >
              {slide.btn1.label}
            </Link>
            <Link
              to={slide.btn2.href}
              style={{
                minWidth: '185px',
                padding: '15px 32px',
                backgroundColor: '#ffffff',
                color: '#1a1a1a',
                fontSize: '13.5px',
                fontWeight: 500,
                letterSpacing: '0.02em',
                textAlign: 'center',
                textDecoration: 'none',
                transition: 'background-color 0.2s ease, transform 0.2s ease',
              }}
            >
              {slide.btn2.label}
            </Link>
          </div>
        </div>

        {/* Subtle Slide Navigation Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          style={{
            position: 'absolute',
            left: '20px',
            top: '52%',
            transform: 'translateY(-50%)',
            zIndex: 20,
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.16)',
            backdropFilter: 'blur(4px)',
            border: '1px solid rgba(255,255,255,0.35)',
            color: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronLeft size={19} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          style={{
            position: 'absolute',
            right: '20px',
            top: '52%',
            transform: 'translateY(-50%)',
            zIndex: 20,
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.16)',
            backdropFilter: 'blur(4px)',
            border: '1px solid rgba(255,255,255,0.35)',
            color: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronRight size={19} />
        </button>

        {/* Minimalist Slide Dots */}
        <div
          style={{
            position: 'absolute',
            bottom: '22px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '8px',
            zIndex: 20,
          }}
        >
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setCurrentSlide(i)}
              style={{
                width: i === currentSlide ? '26px' : '8px',
                height: '3px',
                borderRadius: '2px',
                backgroundColor: i === currentSlide ? '#ffffff' : 'rgba(255,255,255,0.45)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>
      </section>

      {/* ===== COLLECTION CARDS OVERLAPPING THE HERO ===== */}
      <section id="categories" className="home-collections">
        <div className="home-collection-grid">
          {catCards.map((cat, index) => (
            <Link key={cat.label} to={cat.to} className={`home-collection-card home-collection-card-${index + 1}`}>
              <img src={cat.img} alt={cat.label} />
              <span className="home-collection-caption">
                <strong>{cat.label}</strong>
                <span>Shop Now</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== DECORATE YOUR HOME INTRODUCTION ===== */}
      <section className="home-feature-intro">
        <div className="home-editorial">
          <div className="home-editorial-copy">
            <h2>Decorate your<br />home <em>with plants</em></h2>
            <p>Praesent egestas tristique nibh. Sed mollis, eros et ultrices tempus, mauris ipsum aliquam libero, non adipiscing dolor urna a orci. Fusce convallis metus id felis luctus adipiscing. Integer tincidunt. Etiam imperdiet imperdiet orci</p>
            <div className="home-editorial-perks">
              {perks.map((perk) => (
                <div className="home-editorial-perk" key={perk.title}>
                  <span className="home-editorial-perk-icon">{perk.icon}</span>
                  <span><strong>{perk.title}</strong><small>{perk.desc}</small></span>
                </div>
              ))}
            </div>
          </div>
          <div className="home-editorial-plant">
            <img
              src={referenceImages.editorial[1]}
              alt=""
              aria-hidden="true"
              className="home-editorial-ring home-editorial-ring-1"
            />
            <img
              src={referenceImages.editorial[2]}
              alt=""
              aria-hidden="true"
              className="home-editorial-ring home-editorial-ring-2"
            />
            <img
              src={referenceImages.editorial[0]}
              alt="Decorative plant in a ceramic planter"
              className="home-editorial-plant-img"
            />
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section id="featured" className="reference-products-section">
        <div className="reference-product-tabs" role="tablist" aria-label="Product collections">
          <button className={productTab === 'rating' ? 'active' : ''} role="tab" aria-selected={productTab === 'rating'} onClick={() => setProductTab('rating')}>
            Top <em>Rating</em>
          </button>
          <span aria-hidden="true">/</span>
          <button id="bestsellers" className={productTab === 'bestselling' ? 'active' : ''} role="tab" aria-selected={productTab === 'bestselling'} onClick={() => setProductTab('bestselling')}>
            Best <em>Selling</em>
          </button>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : visibleProducts.length > 0 ? (
          <>
            {collectionError && (
              <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '20px', color: '#6b7280', fontSize: '13px' }}>
                <span>{collectionError}</span>
                <button type="button" onClick={fetchProductSections} className="btn-outline">Retry</button>
              </div>
            )}
            <div className="reference-product-grid">
              {visibleProducts.slice(0, 8).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
            <div className="reference-products-more">
              <Link
                to={productTab === 'rating' ? '/shop?sort=rating' : '/shop?sort=popularity'}
                className="reference-view-more-btn"
              >
                <svg
                  className="reference-view-more-arc"
                  width="58"
                  height="58"
                  viewBox="0 0 58 58"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M49.5 13A26 26 0 1 0 49.5 45"
                    stroke="currentColor"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                </svg>
                <span>View more</span>
                <svg
                  className="reference-view-more-arrow"
                  width="18"
                  height="12"
                  viewBox="0 0 18 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 6H16.5M12 1.5L16.5 6L12 10.5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </>
        ) : (
          <div
            role={collectionError ? 'alert' : undefined}
            style={{
              textAlign: 'center',
              padding: '48px 24px',
              backgroundColor: '#faf8f4',
              border: '1px solid #eceae4',
            }}
          >
            <p style={{ fontSize: '15px', color: '#4b5563', marginBottom: '16px' }}>
              {collectionError || 'Explore our full catalogue of indoor plants, succulents, and ceramic pots.'}
            </p>
            {collectionError ? (
              <button type="button" onClick={fetchProductSections} className="btn-outline">Retry loading products</button>
            ) : (
              <Link to="/shop" className="btn-primary">Browse the Shop</Link>
            )}
          </div>
        )}
      </section>

      {/* ===== FEATURED CUSTOMER TESTIMONIAL ===== */}
      <section className="home-featured-testimonial" aria-label="Customer testimonial">
        <svg
          className="home-testimonial-leaf-left"
          viewBox="0 0 120 180"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M-10 30C28 42 52 72 44 108C36 138 12 158 -12 168"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M-6 58C18 68 32 88 26 112"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        <svg
          className="home-testimonial-leaf-right"
          viewBox="0 0 320 300"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M285 305C255 235 220 175 162 118C128 84 96 58 60 44"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M58 44C32 58 18 86 24 114C30 140 58 148 92 138C108 133 118 126 125 120C98 144 68 164 40 162C20 160 12 178 18 198C26 226 62 232 104 214C126 205 142 192 154 180C124 210 92 234 56 242C44 245 40 264 52 282C68 304 108 310 156 286C188 270 212 246 232 222"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M60 44C86 20 126 14 156 30C178 42 184 68 168 96C158 112 146 122 136 130C172 104 204 82 236 86C258 89 270 112 260 140C248 172 212 188 168 180C208 184 246 174 274 192C294 205 296 236 276 264C260 286 230 298 198 294"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse
            cx="132"
            cy="208"
            rx="14"
            ry="24"
            transform="rotate(28 132 208)"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <ellipse
            cx="198"
            cy="144"
            rx="11"
            ry="20"
            transform="rotate(-32 198 144)"
            stroke="currentColor"
            strokeWidth="1.15"
          />
        </svg>

        <div className="home-featured-testimonial-inner">
          <div className="home-featured-testimonial-stars" aria-label="4 out of 5 stars">
            {[0, 1, 2, 3, 4].map((starIndex) => (
              <svg
                key={starIndex}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill={starIndex < 4 ? '#21442c' : '#c6ccc3'}
                aria-hidden="true"
              >
                <path d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z" />
              </svg>
            ))}
          </div>

          <blockquote className="home-featured-testimonial-quote">
            “ Very happy with flacio; plants arrived in excellent condition, were healthy looking with lots of new growth and are thriving! ”
          </blockquote>

          <div className="home-featured-testimonial-author">
            <img src="/ann-smith.jpg" alt="Ann Smith" />
            <span>Ann Smith</span>
          </div>
        </div>
      </section>

      {/* ===== OFFICE PLANTS FEATURE ===== */}
      <section className="home-office-promo" aria-labelledby="home-office-promo-title">
        <div className="home-office-promo-visual">
          <img
            src={referenceImages.promo[3]}
            alt="A bright office interior filled with plants"
            className="home-office-promo-image"
          />
          <svg
            className="home-office-promo-stamp"
            viewBox="0 0 190 190"
            aria-hidden="true"
          >
            <defs>
              <path
                id="home-office-promo-circle"
                d="M 95,95 m -66,0 a 66,66 0 1,1 132,0 a 66,66 0 1,1 -132,0"
              />
            </defs>
            <text textLength="410" lengthAdjust="spacing">
              <textPath href="#home-office-promo-circle">
                DISCOVER OUR FAVORITES
              </textPath>
            </text>
          </svg>
        </div>

        <div className="home-office-promo-copy">
          <h2 id="home-office-promo-title">Plants for <em>offices</em></h2>
          <p>
            Praesent egestas tristique nibh. Sed mollis, eros et ultrices tempus, mauris ipsum aliquam libero, non adipiscing dolor urna a orci. Fusce convallis metus id felis luctus adipiscing. Integer tincidunt. Etiam imperdiet imperdiet orci
          </p>
          <Link to="/shop" className="home-office-promo-button">Shop Collection</Link>
        </div>
      </section>

      {/* ===== PLANT SETS FEATURE ===== */}
      <section className="home-office-promo home-sets-promo" aria-labelledby="home-sets-promo-title">
        <div className="home-office-promo-copy">
          <h2 id="home-sets-promo-title">Sets for all <em>styles</em></h2>
          <p>
            Praesent egestas tristique nibh. Sed mollis, eros et ultrices tempus, mauris ipsum aliquam libero, non adipiscing dolor urna a orci. Fusce convallis metus id felis luctus adipiscing. Integer tincidunt. Etiam imperdiet imperdiet orci
          </p>
          <Link to="/shop" className="home-office-promo-button">Shop Collection</Link>
        </div>

        <div className="home-office-promo-visual">
          <img
            src={referenceImages.promo[4]}
            alt="A styled collection of plants and planters"
            className="home-office-promo-image"
          />
          <svg
            className="home-office-promo-stamp"
            viewBox="0 0 190 190"
            aria-hidden="true"
          >
            <defs>
              <path
                id="home-sets-promo-circle"
                d="M 95,95 m -66,0 a 66,66 0 1,1 132,0 a 66,66 0 1,1 -132,0"
              />
            </defs>
            <text textLength="410" lengthAdjust="spacing">
              <textPath href="#home-sets-promo-circle">DISCOVER OUR FAVORITES</textPath>
            </text>
          </svg>
        </div>
      </section>

      {newsletterSection}

      {/* COMMUNITY INSTAGRAM GALLERY  */}
      <section className="home-instagram-community" aria-labelledby="home-instagram-title">
        <div className="home-instagram-heading">
          <h2 id="home-instagram-title">#bring<em>life</em>in</h2>
          <p>Our community has a thing for plant styling. Get inspired.</p>
        </div>
        <div className="home-instagram-grid">
          {referenceImages.instagram.map((image, index) => (
            <img
              key={image}
              src={image}
              alt={`Plant styling inspiration ${index + 1}`}
              loading="lazy"
            />
          ))}
        </div>
      </section>

      {/*  STORE BENEFITS  */}
      <section className="home-store-benefits" aria-label="Store benefits">
        <div className="home-store-benefits-grid">
          {storeBenefits.map(({ Icon, title, description }) => (
            <div className="home-store-benefit" key={title}>
              <Icon className="home-store-benefit-icon" size={60} strokeWidth={1.6} aria-hidden="true" />
              <div>
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        className="home-back-to-top"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp size={25} strokeWidth={1.8} />
      </button>
    </div>
  );
}
