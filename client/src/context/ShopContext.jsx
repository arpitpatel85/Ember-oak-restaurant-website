import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { io } from 'socket.io-client';
import { products as demoProducts, categories as demoCategories } from '../data/demo';

const ShopContext = createContext(null);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(demoProducts);
  const [categories, setCategories] = useState(demoCategories);
  const [cart, setCart] = useState(() => read('ember-cart', []));
  const [wishlist, setWishlist] = useState(() => read('ember-wishlist', []));
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState('');
  const [apiStatus, setApiStatus] = useState('loading');

  useEffect(() => { localStorage.setItem('ember-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('ember-wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => {
    if (!user?._id) return undefined;
    const socket = io({ path: '/socket.io', withCredentials: true });
    socket.on('order:status', ({ status }) => {
      setToast(`Your order is now ${status}`);
      window.clearTimeout(window.__emberToast);
      window.__emberToast = window.setTimeout(() => setToast(''), 3200);
    });
    return () => socket.disconnect();
  }, [user?._id]);
  useEffect(() => {
    let alive = true;
    Promise.all([api.get('/products'), api.get('/categories').catch(() => null), api.get('/auth/me').catch(() => null)])
      .then(([p, c, me]) => {
        if (!alive) return;
        const rows = Array.isArray(p.data?.products) ? p.data.products : (Array.isArray(p.data) ? p.data : []);
        if (rows.length) setProducts(rows.map(normalizeProduct));
        const cats = c?.data?.categories || c?.data;
        if (Array.isArray(cats) && cats.length) setCategories([{ name: 'All', icon: '✦' }, ...cats.map(x => ({ ...x, name: x.name, icon: x.icon || '◉' }))]);
        if (me?.data?.user) setUser(me.data.user);
        setApiStatus('online');
      })
      .catch(() => { if (alive) setApiStatus('demo'); });
    return () => { alive = false; };
  }, []);

  function notify(message) { setToast(message); window.clearTimeout(window.__emberToast); window.__emberToast = window.setTimeout(() => setToast(''), 2600); }
  function addToCart(product, quantity = 1) {
    setCart(prev => {
      const found = prev.find(item => String(item.product._id) === String(product._id));
      return found ? prev.map(item => String(item.product._id) === String(product._id) ? { ...item, quantity: item.quantity + quantity } : item) : [...prev, { product, quantity }];
    });
    notify(`${product.name} added to your bag`);
  }
  function updateQuantity(id, quantity) { setCart(prev => quantity < 1 ? prev.filter(x => String(x.product._id) !== String(id)) : prev.map(x => String(x.product._id) === String(id) ? { ...x, quantity: Math.min(20, quantity) } : x)); }
  function removeFromCart(id) { setCart(prev => prev.filter(x => String(x.product._id) !== String(id))); }
  function clearCart() { setCart([]); }
  function toggleWishlist(product) {
    const exists = wishlist.some(x => String(x._id) === String(product._id));
    setWishlist(prev => exists ? prev.filter(x => String(x._id) !== String(product._id)) : [...prev, product]);
    notify(exists ? 'Removed from saved dishes' : 'Saved for later');
  }
  async function login(email, password) { const { data } = await api.post('/auth/login', { email, password }); setUser(data.user); return data.user; }
  async function register(payload) { const { data } = await api.post('/auth/register', payload); setUser(data.user); return data.user; }
  async function logout() { try { await api.post('/auth/logout'); } finally { setUser(null); } }
  async function refreshProducts() { try { const { data } = await api.get('/products'); const rows = data.products || data; if (Array.isArray(rows) && rows.length) setProducts(rows.map(normalizeProduct)); } catch { /* demo data remains available */ } }

  const cartCount = cart.reduce((sum, x) => sum + x.quantity, 0);
  const subtotal = cart.reduce((sum, x) => sum + (Number(x.product.price ?? x.product.originalPrice) * x.quantity), 0);
  const value = useMemo(() => ({ products, categories, cart, cartCount, subtotal, wishlist, user, setUser, toast, apiStatus, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, notify, login, register, logout, refreshProducts }), [products, categories, cart, cartCount, subtotal, wishlist, user, toast, apiStatus]);
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
function normalizeProduct(p) { const original = Number(p.originalPrice ?? p.price ?? 0); const sell = Number(p.sellingPrice ?? p.price ?? original); return { ...p, price: sell, originalPrice: original, category: p.categoryName || p.category?.name || p.category || 'Menu', rating: p.averageRating ?? p.rating ?? 4.8, reviewCount: p.reviewCount ?? 0, image: p.images?.[0]?.url || p.image || '/images/hero-burger.jpg', foodType: p.foodType || 'Vegetarian', prep: p.preparationTime ? `${p.preparationTime} min` : (p.prep || '18 min') }; }
export const useShop = () => useContext(ShopContext);
