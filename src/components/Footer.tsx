import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import './footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h3 className="footer-brand">IZA BOUTIQUE</h3>
            <p className="footer-desc">
              Elegance Made for Every Beautiful Moment. Premium children's and traditional dresses boutique in Calicut, Kerala.
            </p>
            <div className="social-links" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <a href="https://www.instagram.com/iza_boutique_calicut?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                <img src="/instagram.png" alt="Instagram" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              </a>
              <a href="https://www.threads.com/@iza_boutique_calicut?xmt=AQG0fQLpTyY-7tPKiNgQbXfUY977f3avnx1dNRWTJsym1xk" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Threads">
                <img src="/threads.png" alt="Threads" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              </a>
              <a href="https://www.facebook.com/people/Iza-Boutique-Calicut/61592735573078/#" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Facebook">
                <img src="/facebook.png" alt="Facebook" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              </a>
            </div>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><Link href="/shop">Shop All</Link></li>
              <li><Link href="/category/newborn">Newborn Nooluket</Link></li>
              <li><Link href="/category/traditional">Traditional Dresses</Link></li>
              <li><Link href="/about">About Us</Link></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-heading">Customer Care</h4>
            <ul className="footer-links">
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/shipping">Shipping Policy</Link></li>
              <li><Link href="/returns">Returns & Exchanges</Link></li>
              <li><Link href="/sizing">Sizing Guide</Link></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-heading">Contact Info</h4>
            <ul className="footer-contact">
              <li>
                <MapPin size={18} className="contact-icon" />
                <span>Kurungottummal, Perumanna, Kozhikode - 673019</span>
              </li>
              <li>
                <Phone size={18} className="contact-icon" />
                <span>+91 12345 67890</span>
              </li>
              <li>
                <Mail size={18} className="contact-icon" />
                <span>hello@izaboutique.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Iza Boutique. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
