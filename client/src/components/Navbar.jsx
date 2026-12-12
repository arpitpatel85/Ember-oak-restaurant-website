import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiArrowUpRight, FiChevronDown, FiHeart, FiMenu, FiSearch, FiShoppingBag, FiUser, FiX } from 'react-icons/fi';
import { useShop } from '../context/ShopContext';

export default function Navbar() {
  const { cartCount, user, logout } = useShop();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const submit = e => { e.preventDefault(); navigate(`/menu?q=${encodeURIComponent(search)}`); setSearchOpen(false); setOpen(false); };
  const close = () => setOpen(false);
  return <>
    <div className="announcement"><span>FRESH FROM OUR KITCHEN</span><i /> Fire-kissed favourites, delivered to your door <Link to="/menu">Order now <FiArrowUpRight /></Link></div>
    <header className="site-header">
      <div className="container nav-shell">
        <button className="mobile-toggle icon-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <FiX /> : <FiMenu />}</button>
        <Link to="/" className="brand" onClick={close} aria-label="Ember and Oak home"><span className="brand-mark"><i /></span><span className="brand-word">ember<span>&</span>oak<small>GOOD FOOD, GATHERED</small></span></Link>
        <nav className={`main-nav ${open ? 'nav-open' : ''}`}>
          <NavLink to="/" onClick={close}>Home</NavLink><NavLink to="/menu" onClick={close}>Our menu</NavLink><NavLink to="/offers" onClick={close}>Offers <span className="nav-dot" /></NavLink><NavLink to="/about" onClick={close}>Our story</NavLink>
          <div className="mobile-nav-extra"><NavLink to="/contact" onClick={close}>Contact</NavLink><NavLink to="/faq" onClick={close}>FAQs</NavLink></div>
        </nav>
        <div className="nav-actions">
          <button className="icon-button search-trigger" aria-label="Search menu" onClick={() => setSearchOpen(!searchOpen)}><FiSearch /></button>
          {user && <Link className="icon-button wishlist-link" to="/wishlist" aria-label="Wishlist"><FiHeart /></Link>}
          {user?.role === 'admin' && <Link className="admin-shortcut" to="/admin">Studio <FiArrowUpRight /></Link>}
          <Link to="/cart" className="bag-button" aria-label={`Shopping bag with ${cartCount} items`}><FiShoppingBag /><span>Bag</span><b>{cartCount}</b></Link>
          {user ? <div className="profile-menu"><Link to="/profile" className="profile-trigger"><span>{(user.name || 'Guest').charAt(0).toUpperCase()}</span><FiChevronDown /></Link><div className="profile-pop"><Link to="/profile">My account</Link><Link to="/orders">My orders</Link><button onClick={() => { logout(); close(); }}>Sign out</button></div></div> : <Link to="/login" className="login-link"><FiUser /><span>Sign in</span></Link>}
        </div>
      </div>
      {searchOpen && <form className="nav-search container" onSubmit={submit}><FiSearch /><input autoFocus placeholder="Find your next favourite..." value={search} onChange={e => setSearch(e.target.value)} /><button type="submit">Search <FiArrowUpRight /></button></form>}
    </header>
  </>;
}
