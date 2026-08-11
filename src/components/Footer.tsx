import Link from 'next/link';
import { Camera, MessageCircle, Share2, Mail, Phone, MapPin } from 'lucide-react';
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
            <div className="social-links">
              <a href="#" className="social-link" aria-label="Instagram"><Camera size={20} /></a>
              <a href="#" className="social-link" aria-label="Facebook"><MessageCircle size={20} /></a>
              <a href="#" className="social-link" aria-label="Twitter"><Share2 size={20} /></a>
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
                <span>Calicut, Kerala, India</span>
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
