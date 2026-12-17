import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  ChevronDown,
  LogOut,
  ArrowRight,
  Home,
  LayoutGrid,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { referenceImages } from '../../utils/referenceImages';

const navMenus = [
  {
    key: 'home',
    label: 'HOME',
    to: '/',
    items: [
      { label: 'Main Storefront', to: '/' },
      { label: 'Shop by Category', to: '/#categories' },
      { label: 'Top Picks', to: '/#featured' },
      { label: 'Plant Care Journal', to: '/#journal' },
    ],
  },
  {
    key: 'shop',
    label: 'SHOP',
    to: '/shop',
    items: [
      { label: 'All Plants & Pots', to: '/shop' },
      { label: 'Indoor Plants', to: '/shop?category=Indoor%20Plants' },
      { label: 'Outdoor Plants', to: '/shop?category=Outdoor%20Plants' },
      { label: 'Air Purifying', to: '/shop?category=Air%20Purifying' },
      { label: 'Succulents', to: '/shop?category=Succulents' },
      { label: 'Ceramic Pots', to: '/shop?category=Ceramic%20Pots' },
      { label: 'Plant Care & Accessories', to: '/shop?category=Plant%20Care' },
    ],
  },
  {
    key: 'product',
    label: 'PRODUCT',
    to: '/shop',
    items: [
      { label: 'Featured Collection', to: '/shop?sort=rating' },
      { label: 'Best Sellers', to: '/#bestsellers' },
      { label: 'New Arrivals', to: '/shop?sort=newest' },
      { label: 'Under ₹999', to: '/shop?maxPrice=999' },
    ],
  },
  {
    key: 'blog',
    label: 'BLOG',
    to: '/#journal',
    items: [
      { label: 'Plant Care Guides', to: '/#journal' },
      { label: 'Low-Light Living', to: '/#journal' },
      { label: 'Watering & Soil Tips', to: '/#journal' },
    ],
  },
  {
    key: 'featured',
    label: 'FEATURED',
    to: '/shop?category=Air%20Purifying',
    items: [
      { label: 'Sale — Up to 30% Off', to: '/shop' },
      { label: 'Air Purifying Picks', to: '/shop?category=Air%20Purifying' },
      { label: 'Ceramic Planters', to: '/shop?category=Ceramic%20Pots' },
      { label: 'Giftable Succulents', to: '/shop?category=Succulents' },
    ],
  },
];

const mobileCategories = [
  'Indoor Plants',
  'Outdoor Plants',
  'Air Purifying',
  'Succulents',
  'Ceramic Pots',
  'Plant Care',
  'Accessories',
];

const homeDemos = [
  { label: 'Home Modern', image: referenceImages.categories[0] },
  { label: 'Home Flat', image: referenceImages.categories[1] },
  { label: 'Home Collection', image: referenceImages.categories[2] },
  { label: 'Home Classic', image: referenceImages.categories[3] },
  { label: 'Home Clean', image: referenceImages.categories[4] },
  { label: 'Home Stylish', image: referenceImages.categories[5] },
];

const shopPromos = [
  { label: 'New Arrivals', image: 'https://wpbingo-flacio.myshopify.com/cdn/shop/files/shop1.webp?v=1727751500', to: '/shop?sort=newest' },
  { label: 'Best Sellers', image: 'https://wpbingo-flacio.myshopify.com/cdn/shop/files/shop2.webp?v=1727751500', to: '/shop?sort=rating' },
];

const shopMenuGroups = [
  {
    title: 'Layout',
    links: [
      ['Standard', '/shop'],
      ['Standard With Banner', '/shop'],
      ['Categories Image 1', '/shop?category=Indoor%20Plants'],
      ['Categories Image 2', '/shop?category=Outdoor%20Plants'],
      ['Fullwidth', '/shop'],
      ['List view', '/shop'],
      ['Simple', '/shop'],
      ['Masonry', '/shop', 'Hot'],
      ['Overlay Header', '/shop'],
      ['Collection List 1', '/shop'],
      ['Collection List 2', '/shop'],
      ['Collection Slider', '/shop', 'New'],
    ],
  },
  {
    title: 'Filter',
    links: [
      ['On top', '/shop'],
      ['Dropdown', '/shop'],
      ['Side out', '/shop'],
      ['Drawer', '/shop'],
      ['Sidebar Style 1', '/shop'],
      ['Sidebar Style 2', '/shop'],
      ['Sidebar Style 3', '/shop', 'Hot'],
      ['Sidebar Style 4', '/shop', 'Hot'],
      ['Filter Scroll', '/shop'],
    ],
  },
  {
    title: 'Loader & Cart',
    links: [
      ['Shop Pagination', '/shop'],
      ['Shop Load more button', '/shop'],
      ['Shop Infinite scrolling', '/shop'],
      ['Cart Dropdown', '/cart'],
      ['Cart Side out', '/cart'],
      ['Cart Page', '/cart'],
    ],
  },
];

const productMenuGroups = [
  {
    title: 'Product Layout',
    links: [
      ['Grid 1 columns', '/shop'], ['Grid 2 columns', '/shop'], ['Grid modern', '/shop'],
      ['Grid sticky', '/shop'], ['Slider full-width', '/shop'], ['Bottom Thumbnails', '/shop'],
      ['Left Thumbnails', '/shop'], ['Right Thumbnails', '/shop'], ['Without Thumbnails', '/shop'],
      ['Left Sidebar', '/shop'], ['Right Sidebar', '/shop'], ['Group Product', '/shop'],
      ['Tab information', '/shop'], ['Collapsible tabs information', '/shop'], ['Full Content information', '/shop'],
    ],
  },
  {
    title: 'Featured',
    links: [
      ['Pre-order product', '/shop', 'Hot'], ['Sticky add to cart', '/shop'], ['Video', '/shop'],
      ['3D, AR models', '/shop'], ['Product 360', '/shop'], ['Countdown Timer', '/shop'],
      ['Frequently Bought Together v1', '/shop'], ['Frequently Bought Together v2', '/shop', 'New'],
      ['Buy more save more', '/shop'], ['Real-time visitors', '/shop'], ['Stock countdown', '/shop'],
      ['Back in stock notification', '/shop', 'New'], ['Dynamic checkout button', '/shop'],
      ['Trust badge', '/shop'], ['Delivery information', '/shop'],
    ],
  },
  {
    title: 'Featured',
    links: [
      ['Product Upsell Features', '/shop'], ['Product pickup', '/shop', 'New'], ['Shipping info', '/shop'],
      ['Ask a Question', '/shop'], ['Product Variable Image', '/shop'], ['Product Variable Color', '/shop'],
      ['Product Variable Color and Check Box', '/shop', 'New'], ['Product Variable Dropdown', '/shop'],
      ['Product Variable Color and Dropdown', '/shop', 'New'], ['Product Variable Box', '/shop'],
      ['Product Variable Check Box', '/shop'],
    ],
  },
  {
    title: 'Product Cart',
    links: [
      ['Scale hover', '/shop'], ['Slider hover', '/shop'], ['Fadein hover', '/shop'], ['Zoom hover', '/shop'],
      ['Icons on hover', '/shop'], ['Icon & add to cart', '/shop'], ['Quick view button', '/shop'],
      ['Add to cart button', '/shop'], ['Wishlist on the bottom', '/wishlist'], ['Dual Button', '/shop'],
      ['Slider up', '/shop'], ['Info on hover', '/shop'], ['Quick shop button', '/shop', 'Hot'],
    ],
  },
];

const blogMenuLinks = [
  'Blog Standard', 'Blog Grid', 'Blog Grid Mix', 'List', 'Post Sidebar',
  'Post One Column', 'Post Parallax Image', 'Post Sticky', 'Post Simple Title',
];

const blogArticles = [
  { category: 'NEWS', title: 'Traveling Solo Is Awesome', image: referenceImages.journal[0] },
  { category: 'NEWS', title: 'Indoor Plants Are Good For Health.', image: referenceImages.journal[1] },
];

const featuredMenuGroups = [
  {
    title: 'Page',
    links: [['About Us', '/pages/about-us'], ['Contact Us', '/pages/contact-us'], ['Faqs', '/pages/faq'], ['Faqs 2', '/pages/faq'], ['Wishlist', '/wishlist'], ['404 Error', '/not-found']],
  },
  {
    title: 'Portfolio',
    links: [['2 Columns', '/shop'], ['3 Columns', '/shop'], ['4 Columns', '/shop'], ['Masonry Layout', '/shop', 'New']],
  },
  {
    title: 'Featured',
    links: [['Announcement bar', '/'], ['Popup Newsletter', '/'], ['Popup Compare', '/', 'New'], ['Cookies law info', '/'], ['RTL Layout', '/']],
  },
  {
    title: 'Lookbook',
    links: [['Lookbook Single', '/shop'], ['Lookbook In Page', '/shop'], ['Lookbook Simple', '/shop']],
  },
  {
    title: 'Instagram Shop',
    links: [['Instagram Shop Slider', '/#bringlifein'], ['Instagram Shop Grid Modern', '/#bringlifein'], ['Instagram Shop in Page', '/#bringlifein']],
  },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { items: wishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [productMenuOffset, setProductMenuOffset] = useState(0);
  const [blogMenuOffset, setBlogMenuOffset] = useState(0);
  const [featuredMenuOffset, setFeaturedMenuOffset] = useState(0);

  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeAllMenus = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setUserMenuOpen(false);
    setSearchOpen(false);
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isTransparent = isHome && !scrolled && !searchOpen;
  const fgColor = isTransparent ? '#ffffff' : '#1a1a1a';
  const brandColor = isTransparent ? '#ffffff' : '#224229';

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
      setSearchOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const handleNavClick = (to) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      const id = to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(to);
  };

  const navContainerStyle = isHome
    ? scrolled
      ? {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 120,
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #eceae4',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
        }
      : searchOpen
        ? {
            position: 'relative',
            zIndex: 120,
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #eceae4',
            transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
          }
        : {
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 120,
            backgroundColor: 'transparent',
            borderBottom: '1px solid rgba(255, 255, 255, 0.28)',
            transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
          }
    : {
        position: 'relative',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #eceae4',
        boxShadow: scrolled ? '0 4px 20px rgba(0,0,0,0.06)' : 'none',
        transition: 'box-shadow 0.3s ease',
      };

  return (
    <header
      style={{
        position: isHome ? 'relative' : 'sticky',
        top: 0,
        zIndex: 120,
      }}
    >
      {/* Top Announcement Bar */}
      {showAnnouncement && (
        <div
          style={{
            position: 'relative',
            backgroundColor: '#224229',
            color: '#ffffff',
            height: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 48px',
            fontSize: '12.5px',
            letterSpacing: '0.02em',
          }}
        >
          <span>Free standard delivery on orders over ₹999</span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            style={{
              position: 'absolute',
              right: '20px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              color: '#224229',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <X size={11} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div style={navContainerStyle}>
        <div
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '0 clamp(16px, 3vw, 48px)',
            height: '72px',
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
          }}
        >
          {/* Left: Hamburger (Mobile/Tablet) + Desktop Nav Links */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="mobile-menu-btn"
              style={{
                color: fgColor,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '6px 6px 6px 0',
              }}
            >
              <Menu size={22} strokeWidth={1.7} />
            </button>

            <nav className="desktop-nav" style={{ gap: '24px' }}>
              {navMenus.map((menu) => {
                const isActive =
                  (menu.key === 'home' && location.pathname === '/') ||
                  (menu.key === 'shop' && location.pathname === '/shop');

                return (
                  <div
                    key={menu.key}
                    style={{ position: 'relative', padding: '10px 0' }}
                    onMouseEnter={(event) => {
                      setOpenDropdown(menu.key);
                      if (menu.key === 'product') {
                        setProductMenuOffset(event.currentTarget.getBoundingClientRect().left);
                      }
                      if (menu.key === 'blog') {
                        setBlogMenuOffset(event.currentTarget.getBoundingClientRect().left);
                      }
                      if (menu.key === 'featured') {
                        setFeaturedMenuOffset(event.currentTarget.getBoundingClientRect().left);
                      }
                    }}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => handleNavClick(menu.to)}
                      className={`nav-link-item ${isActive ? 'is-active' : ''}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11.5px',
                        fontWeight: 500,
                        letterSpacing: '0.12em',
                        color: fgColor,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'opacity 0.2s ease, color 0.3s ease',
                      }}
                    >
                      <span>{menu.label}</span>
                      <ChevronDown size={11} strokeWidth={1.8} style={{ opacity: 0.85 }} />
                    </button>

                    {openDropdown === menu.key && (
                      menu.key === 'home' ? (
                        <div className="home-mega-menu" aria-label="Homepage styles">
                          <div className="home-mega-menu__grid">
                            {homeDemos.map(({ label, image }) => (
                              <Link className="home-mega-menu__card" key={label} to="/#categories" onClick={closeAllMenus}>
                                <img src={image} alt={`${label} homepage preview`} />
                                <span>{label}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : menu.key === 'shop' ? (
                        <div className="shop-mega-menu" aria-label="Shop collections and options">
                          <div className="shop-mega-menu__content">
                            <div className="shop-mega-menu__promos">
                              {shopPromos.map(({ label, image, to }) => (
                                <Link className="shop-mega-menu__promo" key={label} to={to} onClick={closeAllMenus}>
                                  <img src={image} alt="" />
                                  <span>{label}</span>
                                </Link>
                              ))}
                            </div>
                            {shopMenuGroups.map(({ title, links }) => (
                              <div className="shop-mega-menu__group" key={title}>
                                <h2>{title}</h2>
                                <ul>
                                  {links.map(([label, to, badge]) => (
                                    <li key={label}>
                                      <Link to={to} onClick={closeAllMenus}>
                                        <span>{label}</span>
                                        {badge && <small className={`shop-mega-menu__badge shop-mega-menu__badge--${badge.toLowerCase()}`}>{badge}</small>}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : menu.key === 'product' ? (
                        <div className="product-mega-menu" style={{ left: `-${productMenuOffset}px` }} aria-label="Product options">
                          <div className="product-mega-menu__grid">
                            {productMenuGroups.map(({ title, links }, groupIndex) => (
                              <div className="product-mega-menu__group" key={`${title}-${groupIndex}`}>
                                <h2>{title}</h2>
                                <ul>
                                  {links.map(([label, to, badge]) => (
                                    <li key={label}>
                                      <Link to={to} onClick={closeAllMenus}>
                                        <span>{label}</span>
                                        {badge && <small className={`shop-mega-menu__badge shop-mega-menu__badge--${badge.toLowerCase()}`}>{badge}</small>}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : menu.key === 'blog' ? (
                        <div className="blog-mega-menu" style={{ '--blog-anchor-left': `${blogMenuOffset}px` }} aria-label="Blog layouts and articles">
                          <div className="blog-mega-menu__links">
                            <h2>Layout &amp; Post</h2>
                            <ul>
                              {blogMenuLinks.map((label) => (
                                <li key={label}><Link to="/#journal" onClick={closeAllMenus}>{label}</Link></li>
                              ))}
                            </ul>
                          </div>
                          <div className="blog-mega-menu__articles">
                            {blogArticles.map(({ category, title, image }) => (
                              <Link className="blog-mega-menu__article" key={title} to="/#journal" onClick={closeAllMenus}>
                                <img src={image} alt="" />
                                <span className="blog-mega-menu__article-copy">
                                  <small>{category}</small>
                                  <strong>{title}</strong>
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : menu.key === 'featured' ? (
                        <div className="featured-mega-menu" style={{ left: `-${featuredMenuOffset}px` }} aria-label="Featured pages and collections">
                          <div className="featured-mega-menu__grid">
                            {featuredMenuGroups.map(({ title, links }) => (
                              <div className="featured-mega-menu__group" key={title}>
                                <h2>{title}</h2>
                                <ul>
                                  {links.map(([label, to, badge]) => (
                                    <li key={label}>
                                      <Link to={to} onClick={closeAllMenus}>
                                        <span>{label}</span>
                                        {badge && <small className={`shop-mega-menu__badge shop-mega-menu__badge--${badge.toLowerCase()}`}>{badge}</small>}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            minWidth: '215px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #eceae4',
                            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.1)',
                            padding: '10px 0',
                            zIndex: 250,
                          }}
                        >
                          {menu.items.map((item) => (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => handleNavClick(item.to)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                width: '100%',
                                textAlign: 'left',
                                padding: '9px 20px',
                                fontSize: '13px',
                                color: '#374151',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s ease, color 0.15s ease',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#f7f5f0';
                                e.currentTarget.style.color = '#224229';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#374151';
                              }}
                            >
                              <span>{item.label}</span>
                            </button>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Center: Centered Serif Brand Wordmark */}
          <Link
            to="/"
            onClick={closeAllMenus}
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(1.7rem, 2.3vw, 2.05rem)',
              fontWeight: 500,
              color: brandColor,
              textDecoration: 'none',
              letterSpacing: '0.02em',
              lineHeight: 1,
              justifySelf: 'center',
              transition: 'color 0.3s ease',
            }}
          >
            flacio
          </Link>

          {/* Right: Search, Account, Wishlist, Cart */}
          <div
            style={{
              justifySelf: 'end',
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(14px, 1.5vw, 20px)',
            }}
          >
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              style={{
                color: fgColor,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                transition: 'opacity 0.2s ease, color 0.3s ease',
              }}
            >
              <Search size={19} strokeWidth={1.6} />
            </button>

            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-label="Account"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: fgColor,
                  padding: '4px',
                  transition: 'color 0.3s ease',
                }}
              >
                <User size={19} strokeWidth={1.6} />
                {user && (
                  <span className="desktop-nav" style={{ fontSize: '12px', fontWeight: 500 }}>
                    {user.name.split(' ')[0]}
                  </span>
                )}
              </button>

              {userMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 10px)',
                    backgroundColor: '#ffffff',
                    border: '1px solid #eceae4',
                    boxShadow: '0 14px 32px rgba(0,0,0,0.12)',
                    minWidth: '195px',
                    zIndex: 250,
                    padding: '8px 0',
                  }}
                >
                  {user ? (
                    <>
                      <div style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6' }}>
                        <p style={{ fontSize: '13px', fontWeight: 600, color: '#1a1a1a' }}>{user.name}</p>
                        <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        style={{ display: 'block', padding: '10px 16px', fontSize: '13px', color: '#374151', textDecoration: 'none' }}
                      >
                        My Profile
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        style={{ display: 'block', padding: '10px 16px', fontSize: '13px', color: '#224229', fontWeight: 600, textDecoration: 'none' }}
                      >
                        Admin Panel
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          width: '100%',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#dc2626',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setUserMenuOpen(false)}
                        style={{ display: 'block', padding: '10px 16px', fontSize: '13px', color: '#374151', textDecoration: 'none' }}
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setUserMenuOpen(false)}
                        style={{ display: 'block', padding: '10px 16px', fontSize: '13px', color: '#224229', fontWeight: 600, textDecoration: 'none' }}
                      >
                        Create Account
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        style={{
                          display: 'block',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#1f3d26',
                          fontWeight: 600,
                          textDecoration: 'none',
                          borderTop: '1px solid #f3f4f6',
                          marginTop: '4px',
                        }}
                      >
                        Admin Panel
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link
              to="/wishlist"
              onClick={closeAllMenus}
              aria-label="Wishlist"
              style={{
                position: 'relative',
                color: fgColor,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                transition: 'color 0.3s ease',
              }}
            >
              <Heart size={19} strokeWidth={1.6} />
              <span
                style={{
                  position: 'absolute',
                  top: '-3px',
                  right: '-5px',
                  backgroundColor: '#224229',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 600,
                  borderRadius: '50%',
                  width: '17px',
                  height: '17px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                {wishlist.length}
              </span>
            </Link>

            <Link
              to="/cart"
              onClick={closeAllMenus}
              aria-label="Shopping bag"
              style={{
                position: 'relative',
                color: fgColor,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                transition: 'color 0.3s ease',
              }}
            >
              <ShoppingBag size={19} strokeWidth={1.6} />
              <span
                style={{
                  position: 'absolute',
                  top: '-3px',
                  right: '-5px',
                  backgroundColor: '#224229',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 600,
                  borderRadius: '50%',
                  width: '17px',
                  height: '17px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Slide-Down Search Bar */}
        {searchOpen && (
          <div
            style={{
              borderTop: '1px solid #eceae4',
              backgroundColor: '#faf8f4',
              padding: '14px clamp(16px, 3vw, 48px)',
            }}
          >
            <form
              onSubmit={handleSearch}
              style={{
                maxWidth: '640px',
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Search size={17} style={{ color: '#6b7280', flexShrink: 0 }} />
              <input
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search indoor plants, ceramic pots, care tools..."
                style={{
                  flex: 1,
                  padding: '10px 4px',
                  border: 'none',
                  borderBottom: '1px solid #d1d5db',
                  backgroundColor: 'transparent',
                  fontSize: '14px',
                  color: '#1a1a1a',
                  outline: 'none',
                }}
                autoFocus
              />
              <button
                type="submit"
                style={{
                  backgroundColor: '#224229',
                  color: '#ffffff',
                  padding: '9px 22px',
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                Search <ArrowRight size={13} />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                style={{
                  padding: '8px',
                  color: '#6b7280',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.45)',
              zIndex: 300,
            }}
          />
          <div
            style={{
              position: 'fixed',
              left: 0,
              top: 0,
              bottom: 0,
              width: '300px',
              maxWidth: '85vw',
              backgroundColor: '#ffffff',
              zIndex: 400,
              padding: '24px',
              overflowY: 'auto',
              boxShadow: '4px 0 28px rgba(0,0,0,0.16)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                paddingBottom: '16px',
                borderBottom: '1px solid #f0ede6',
              }}
            >
              <span
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: '1.65rem',
                  fontWeight: 500,
                  color: '#224229',
                }}
              >
                flacio
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}
              >
                <X size={22} />
              </button>
            </div>

            {[
              { label: 'Home', to: '/' },
              { label: 'Shop All', to: '/shop' },
              { label: 'Featured Plants', to: '/shop?sort=rating' },
              { label: 'Plant Journal', to: '/#journal' },
              { label: 'Wishlist', to: '/wishlist' },
              { label: 'Shopping Bag', to: '/cart' },
              { label: 'My Profile', to: '/profile' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '13px 0',
                  borderBottom: '1px solid #f3f4f6',
                  fontSize: '14px',
                  letterSpacing: '0.04em',
                  color: '#1a1a1a',
                  background: 'none',
                  borderLeft: 'none',
                  borderRight: 'none',
                  borderTop: 'none',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                {item.label}
              </button>
            ))}

            <p
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#9ca3af',
                letterSpacing: '0.14em',
                margin: '22px 0 8px',
                textTransform: 'uppercase',
              }}
            >
              Categories
            </p>
            {mobileCategories.map((cat) => (
              <Link
                key={cat}
                to={`/shop?category=${encodeURIComponent(cat)}`}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: 'block',
                  padding: '9px 0',
                  borderBottom: '1px solid #f9fafb',
                  fontSize: '13.5px',
                  color: '#4b5563',
                  textDecoration: 'none',
                }}
              >
                {cat}
              </Link>
            ))}

            {!user ? (
              <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    textAlign: 'center',
                    padding: '12px',
                    border: '1.5px solid #224229',
                    color: '#224229',
                    fontSize: '13px',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                  }}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    textAlign: 'center',
                    padding: '12px',
                    backgroundColor: '#224229',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                  }}
                >
                  Create Account
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    textAlign: 'center',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    color: '#1f3d26',
                    fontSize: '13px',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                  }}
                >
                  Admin Panel
                </Link>
              </div>
            ) : (
              <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    textAlign: 'center',
                    padding: '12px',
                    backgroundColor: '#224229',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                  }}
                >
                  Admin Panel
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1.5px solid #dc2626',
                    color: '#dc2626',
                    fontSize: '13px',
                    fontWeight: 600,
                    background: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </>
      )}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {[
          { to: '/', label: 'Home', icon: <Home size={18} /> },
          { to: '/shop', label: 'Shop', icon: <LayoutGrid size={18} /> },
          { to: user ? '/profile' : '/login', label: 'Account', icon: <User size={18} /> },
          { to: '/wishlist', label: 'Wishlist', icon: <Heart size={18} />, count: wishlist.length },
        ].map((item) => <Link key={item.label} to={item.to} className="mobile-bottom-link" aria-label={item.label}>
          <span className="mobile-bottom-icon">{item.icon}{item.count > 0 && <i>{item.count}</i>}</span>
          <span>{item.label}</span>
        </Link>)}
      </nav>
    </header>
  );
}
