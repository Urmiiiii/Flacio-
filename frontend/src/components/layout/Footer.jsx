import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail, MessageCircle, Music2, X } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const footerColumns = [
  {
    title: 'Company',
    links: ['About', 'Careers', 'Press', 'Corporate Orders', 'Refer a Friend', 'Our Guarantee'],
  },
  {
    title: 'Support',
    links: ['Help + FAQs', 'Track Your Order', 'Shipping', 'Returns', 'Contact Support'],
  },
  {
    title: 'Plant Questions?',
    links: ['Plant Care Tips', 'Plant Life Blog', 'Vera Plant Care App', 'Meet Plant Mom', 'Contact the Grow-How™ Team'],
  },
];

const socialLinks = [
  { label: 'Facebook', mark: 'f', href: 'https://www.facebook.com/' },
  { label: 'X', Icon: X, href: 'https://x.com/' },
  { label: 'WhatsApp', Icon: MessageCircle, href: 'https://www.whatsapp.com/' },
  { label: 'TikTok', Icon: Music2, href: 'https://www.tiktok.com/' },
];

const paymentMethods = ['mastercard', 'Apple Pay', 'VISA', 'AMEX', 'PayPal', 'clearpay'];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.matchMedia('(max-width: 520px)').matches);
  const [openSection, setOpenSection] = useState(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 520px)');
    const updateViewport = () => setIsMobileViewport(media.matches);
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  const sectionExpanded = (key) => !isMobileViewport || openSection === key;
  const toggleSection = (key) => setOpenSection((current) => current === key ? null : key);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await api.post('/newsletter', { email });
      setSubmitted(true);
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not subscribe right now');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__columns">
          {footerColumns.map(({ title, links }) => {
            const sectionKey = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const expanded = sectionExpanded(sectionKey);
            return (
            <nav className="site-footer__column" aria-label={title} key={title}>
              <h2>
                <button type="button" className="site-footer__toggle" aria-expanded={expanded} aria-controls={`footer-${sectionKey}`} onClick={() => toggleSection(sectionKey)}>
                  {title}<ChevronDown className="site-footer__chevron" size={20} />
                </button>
              </h2>
              <ul id={`footer-${sectionKey}`} className="site-footer__link-list" data-expanded={expanded}>
                {links.map((label) => (
                  <li key={label}>
                    <Link to={`/pages/${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          );})}

          <section className="site-footer__signup">
            <h2>
              <button type="button" id="footer-signup-title" className="site-footer__toggle" aria-expanded={sectionExpanded('newsletter')} aria-controls="footer-signup-details" onClick={() => toggleSection('newsletter')}>
                Stay in the loop<ChevronDown className="site-footer__chevron" size={20} />
              </button>
            </h2>
            <div id="footer-signup-details" className="site-footer__signup-details" data-expanded={sectionExpanded('newsletter')}>
            <p>Stay in the loop with special offers, plant-parenting tips, and more.</p>
            {submitted ? (
              <p className="site-footer__success" role="status">You’re subscribed. Thanks for joining us!</p>
            ) : (
              <form className="site-footer__form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Email address..."
                  aria-label="Email address"
                  required
                />
                <button type="submit" aria-label="Subscribe to the newsletter" disabled={loading}>
                  <Mail size={25} strokeWidth={1.7} />
                </button>
              </form>
            )}
            </div>
            <div className="site-footer__socials" aria-label="Social media">
              {socialLinks.map(({ label, Icon, mark, href }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noreferrer">
                  {Icon ? <Icon size={19} strokeWidth={1.8} /> : <span className="site-footer__social-mark">{mark}</span>}
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="site-footer__payments" aria-label="Accepted payment methods">
          {paymentMethods.map((method) => (
            <span className={`site-footer__payment site-footer__payment--${method.toLowerCase().replace(/[^a-z]+/g, '-')}`} key={method}>
              {method === 'mastercard' ? <span className="site-footer__mastercard"><i /><i /></span> : method}
            </span>
          ))}
        </div>

        <div className="site-footer__bottom">
          <p>© 2024 Flacio. All rights reserved.</p>
          <div>
            {['Privacy Policy', 'Terms of Service', 'Sitemap'].map((label) => (
              <Link key={label} to={`/pages/${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
