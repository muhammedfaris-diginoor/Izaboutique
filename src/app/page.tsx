import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import './home.css';

export const revalidate = 60;

export default async function Home() {
  const featuredProducts = await prisma.product.findMany({
    where: { featured: true, status: 'ACTIVE' },
    take: 4,
  });

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Elegance Made for Every Beautiful Moment</h1>
          <p className="hero-subtitle">Premium children's & traditional dresses, tailored to perfection.</p>
          <div className="hero-actions">
            <Link href="/shop" className="btn-primary">Shop Collection</Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="category-grid">
            <Link href="/category/newborn" className="category-card">
              <div className="category-image-wrap">
                <img 
                  src="https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&auto=format&fit=crop&q=60" 
                  alt="Newborn Nooluket" 
                  className="category-image"
                />
              </div>
              <div className="category-overlay">
                <h3 className="category-name">Newborn Nooluket</h3>
              </div>
            </Link>
            <Link href="/category/traditional" className="category-card">
              <div className="category-image-wrap">
                <img 
                  src="https://images.unsplash.com/photo-1621086884025-a131a4739506?w=800&auto=format&fit=crop&q=60" 
                  alt="Traditional Dresses" 
                  className="category-image"
                />
              </div>
              <div className="category-overlay">
                <h3 className="category-name">Traditional</h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured section bg-secondary">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Pieces</h2>
            <Link href="/shop" className="view-all-link">View All</Link>
          </div>
          
          <div className="grid grid-cols-4 gap-8">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
            {featuredProducts.length === 0 && (
              <p className="text-secondary">No featured products available at the moment.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
