import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiInstagram, FiMapPin } from 'react-icons/fi';
export default function Footer() { return <footer className="site-footer">
  <div className="container footer-top"><div className="footer-brand"><Link to="/" className="brand brand-light"><span className="brand-mark"><i /></span><span className="brand-word">ember<span>&</span>oak<small>GOOD FOOD, GATHERED</small></span></Link><p>Good food is never just food.<br/>It’s a reason to slow down and stay awhile.</p><a className="social-link" href="https://instagram.com" aria-label="Instagram"><FiInstagram /></a></div>
    <div className="footer-column"><h5>Explore</h5><Link to="/menu">Our menu</Link><Link to="/offers">The good stuff</Link><Link to="/about">Our story</Link><Link to="/faq">FAQs</Link></div>
    <div className="footer-column"><h5>Here for you</h5><Link to="/contact">Get in touch</Link><Link to="/delivery-policy">Delivery & pickup</Link><Link to="/refund-policy">Returns & refunds</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms & conditions</Link></div>
    <div className="footer-column footer-visit"><h5>Come on over</h5><p><FiMapPin /> 17, Civil Lines<br/><span>Kanpur, Uttar Pradesh 208001</span></p><p>Every day, 12 noon – 11 pm</p><Link to="/contact" className="footer-directions">Get directions <FiArrowUpRight /></Link></div>
  </div><div className="container footer-bottom"><span>© 2026 Ember & Oak. Made with a little extra butter.</span><span>Good food. Great mood. Always.</span></div>
</footer>; }
