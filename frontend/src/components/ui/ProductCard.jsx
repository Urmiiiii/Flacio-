import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown, Heart, Search, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice, getDiscountPercent } from '../../utils/helpers';
import { getProductImages } from '../../utils/referenceImages';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [compared, setCompared] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');

  if (!product) return null;

  const displayPrice = product.discountPrice || product.price;
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const primaryImage = getProductImages(product, 0);
  const secondaryImage = product.hoverImage && !product.hoverImage.includes('images.unsplash.com')
    ? product.hoverImage : getProductImages(product, 1);
  const imgSrc = hovered ? secondaryImage : primaryImage;
  const wishlisted = isWishlisted(product._id);
  const sizes = product.sizes?.length
    ? product.sizes
    : /beginner set/i.test(product.name) ? ['30cm', '50cm', '60cm'] : [];
  const openProduct = () => navigate(`/product/${product._id}`);

  return (
    <article
      className={`product-card reference-product-card${hovered ? ' is-hovered' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="reference-product-image-wrap">
        <img className="reference-product-image" src={imgSrc} alt={product.name} onClick={openProduct} />

        {discount > 0 && <span className="reference-product-sale">− {discount}%</span>}
        {product.stock === 0 && <span className="reference-product-stock">Out of stock</span>}

        <div className="reference-product-actions" aria-label={`${product.name} quick actions`}>
          <button type="button" aria-label="Add to bag" title="Add to bag" disabled={product.stock <= 0} onClick={() => addToCart(product)}>
            <ShoppingBag size={21} strokeWidth={1.5} />
          </button>
          <button type="button" aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} title="Wishlist" onClick={() => toggleWishlist(product)}>
            <Heart size={22} strokeWidth={1.5} fill={wishlisted ? '#24472f' : 'none'} />
          </button>
          <button type="button" aria-label={compared ? 'Remove from comparison' : 'Compare product'} title="Compare" aria-pressed={compared} onClick={() => setCompared((value) => !value)}>
            <ArrowUpDown size={22} strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Quick view" title="Quick view" onClick={openProduct}>
            <Search size={22} strokeWidth={1.5} />
          </button>
        </div>

        {product.stock > 0 && (
          <div className="reference-product-hover-panel">
            <button type="button" className="reference-product-add" onClick={() => addToCart(product)}>
              Add to bag
            </button>
            {sizes.length > 0 && (
              <div className="reference-product-sizes" aria-label="Choose plant size">
                {sizes.map((size) => (
                  <button type="button" key={size} className={selectedSize === size ? 'selected' : ''} onClick={() => setSelectedSize(size)}>
                    {size}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="reference-product-info">
        <div className="reference-product-rating" aria-label={`Rated ${product.rating || 0} out of 5`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} size={19} fill={index < Math.round(product.rating || 0) ? 'currentColor' : 'none'} />
          ))}
        </div>
        <button type="button" className="reference-product-title" onClick={openProduct}>{product.name}</button>
        <div className="reference-product-price">
          {product.discountPrice && <del>{formatPrice(product.price)}</del>}
          <span>{formatPrice(displayPrice)}</span>
        </div>
        {product.colors?.length > 0 && (
          <div className="reference-product-colors" aria-label="Available colors">
            {product.colors.slice(0, 4).map((color) => (
              <span key={color.name || color} title={color.name || color} style={{ backgroundColor: color.hex || color }} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
