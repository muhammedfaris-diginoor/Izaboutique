import { Baby, Crown } from 'lucide-react';

export default function CategoriesPage() {
  return (
    <div>
      <div className="header-actions">
        <h1 className="admin-page-title">Categories</h1>
      </div>
      
      <p style={{ color: '#888', marginBottom: '2rem', fontSize: '1.1rem' }}>
        Iza Boutique exclusively features two premium collections for our young clientele.
      </p>

      <div className="category-grid">
        <div className="category-card">
          <div className="category-icon">
            <Baby size={40} />
          </div>
          <h3>Newborn Nooluket Girls</h3>
          <p>
            Delicate, soft, and culturally rich attire designed specifically for newborn girls' Noolukettu ceremonies. 
            Crafted with the finest organic materials for ultimate comfort and tradition.
          </p>
          <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem', width: '100%' }}>
            <button className="btn btn-secondary" style={{ flex: 1 }}>View Products</button>
          </div>
        </div>

        <div className="category-card">
          <div className="category-icon">
            <Crown size={40} />
          </div>
          <h3>Traditional</h3>
          <p>
            Timeless traditional wear including Pattu Pavadai, Anarkali, and Lehenga sets. 
            Vibrant colors and exquisite embroidery perfect for festivals and grand family celebrations.
          </p>
          <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem', width: '100%' }}>
            <button className="btn btn-secondary" style={{ flex: 1 }}>View Products</button>
          </div>
        </div>
      </div>
    </div>
  );
}
