import { Link, useParams } from 'react-router-dom';

const pages = {
  'about-us': ['About Flacio', 'We bring considered greenery into everyday spaces. Each plant is selected for quality, packed with care, and paired with practical guidance so it can thrive at home.'],
  careers: ['Careers', 'We’re a small team of plant people, makers, and thoughtful problem solvers. This page shares current opportunities as they become available.'],
  press: ['Press', 'This page is the home for Flacio brand stories and press resources.'],
  sustainability: ['Sustainability', 'We choose recyclable packaging where possible, source resilient plants, and share care advice that helps every plant live longer.'],
  'gift-cards': ['Gift Cards', 'A Flacio gift card lets someone choose the plants and planters that feel right for their space. Contact our team to arrange a gift card.'],
  faq: ['Frequently Asked Questions', 'New plants need a little time to settle in. Follow the light and watering guidance on each product page, and reach out if you need help choosing a plant.'],
  'track-order': ['Track Your Order', 'Sign in and contact our team with your order reference for the latest delivery update.'],
  'shipping-policy': ['Shipping Policy', 'Orders are packed carefully for safe delivery. Standard delivery is complimentary on orders over ₹999; a ₹99 delivery fee applies below that amount.'],
  returns: ['Returns', 'If your plant arrives damaged, contact us within 48 hours with your order reference and clear photos so we can help.'],
  'contact-us': ['Contact Us', 'For help with a purchase, sign in and open My Orders to find your order reference and delivery status.'],
  'privacy-policy': ['Privacy Policy', 'We use the information you provide to manage your account, cart, orders, and requested updates. We do not display your private account details publicly.'],
  'terms-of-service': ['Terms of Service', 'Product availability and plant characteristics may vary naturally. Orders are confirmed after stock availability and delivery details are checked.'],
  sitemap: ['Sitemap', 'Browse the store, view collections, learn about Flacio, or manage your account.'],
};

export default function InfoPage() {
  const { slug } = useParams();
  const [title, copy] = pages[slug] || ['Page not found', 'This page is not available.'];
  return <main style={{ minHeight: '50vh', padding: '72px 24px', background: '#faf8f4' }}>
    <article style={{ maxWidth: 760, margin: '0 auto', background: 'white', padding: 'clamp(28px, 6vw, 64px)' }}>
      <p style={{ color: '#557a5f', fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase' }}>Flacio Journal</p>
      <h1 style={{ fontSize: 'clamp(34px, 5vw, 52px)', fontWeight: 400, margin: '12px 0 20px' }}>{title}</h1>
      <p style={{ color: '#68706a', lineHeight: 1.85, fontSize: 15 }}>{copy}</p>
      {slug === 'track-order' && <Link to="/profile?tab=orders" style={{ display: 'inline-flex', marginTop: 20, color: '#224229', textDecoration: 'underline' }}>View my orders</Link>}
      <Link to="/shop" className="btn-primary" style={{ marginTop: 28 }}>Explore the collection</Link>
    </article>
  </main>;
}
