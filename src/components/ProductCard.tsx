import Link from 'next/link';
import './product-card.css';

interface Product {
  id: string;
  name: string;
  price: number;
  images: string;
}

export default function ProductCard({ product }: { product: Product }) {
  let images: string[] = [];
  if (typeof product.images === 'string') {
    if (product.images.startsWith('[')) {
      try {
        images = JSON.parse(product.images);
      } catch (e) {}
    } else {
      images = [product.images];
    }
  }

  const mainImage = images[0] || 'https://via.placeholder.com/400x500?text=No+Image';

  return (
    <div className="product-card">
      <Link href={`/product/${product.id}`} className="product-image-link">
        <div className="image-container">
          <img src={mainImage} alt={product.name} className="product-image" loading="lazy" />
        </div>
      </Link>
      <div className="product-info">
        <Link href={`/product/${product.id}`} className="product-name-link">
          <h3 className="product-name">{product.name}</h3>
        </Link>
        <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: '0.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'flex-start', gap: '4px', lineHeight: '1.3' }}>
          <span>⚠</span>
          <span>Important: Orders are dispatched within 5 days after order confirmation.</span>
        </div>
        <p className="product-price">₹{product.price.toFixed(2)}</p>
      </div>
    </div>
  );
}
