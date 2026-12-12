import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiPlus, FiStar } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const [loaded, setLoaded] = useState(false);
  const saved = wishlist.some(x => String(x._id) === String(product._id));
  const discount = product.discount || (product.originalPrice > product.price ? Math.round((1 - product.price / product.originalPrice) * 100) : 0);
  return <article className="food-card">
    <div className="food-card-image">
      <Link to={`/menu/${product.slug || product._id}`} aria-label={`View ${product.name}`}>
        <img src={product.image || '/images/hero-burger.jpg'} alt={product.name} loading="lazy" onLoad={() => setLoaded(true)} onError={e => { e.currentTarget.src = '/images/hero-burger.jpg'; e.currentTarget.onerror = null; }} />
      </Link>
      {discount > 0 && <span className="discount-pill">{discount}% OFF</span>}
      <button className={`heart-button ${saved ? 'is-saved' : ''}`} onClick={() => toggleWishlist(product)} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}><FiHeart /></button>
      <span className={`food-tag ${String(product.foodType).toLowerCase().includes('non') ? 'nonveg' : ''}`}><i />{product.foodType || 'Vegetarian'}</span>
    </div>
    <div className="food-card-content">
      <div className="food-meta"><span>{product.category}</span><span className="rating"><FiStar fill="currentColor" /> {Number(product.rating || 4.8).toFixed(1)} <small>({product.reviewCount || 0})</small></span></div>
      <Link className="food-name" to={`/menu/${product.slug || product._id}`}>{product.name}</Link>
      <p className="food-description">{product.description}</p>
      <div className="food-card-bottom">
        <div className="food-price"><strong>₹{Number(product.price).toLocaleString('en-IN')}</strong>{Number(product.originalPrice) > Number(product.price) && <del>₹{Number(product.originalPrice).toLocaleString('en-IN')}</del>}</div>
        <button className="add-button" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to bag`}><FiPlus /><span>Add</span></button>
      </div>
    </div>
  </article>;
}
