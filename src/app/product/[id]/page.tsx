import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import AddToCartForm from '@/components/AddToCartForm';
import './product-detail.css';

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true }
  });

  if (!product) {
    notFound();
  }

  let images: string[] = [];
  try {
    images = JSON.parse(product.images);
  } catch (e) {
    // fallback
  }
  
  if (images.length === 0) {
    images = ['https://via.placeholder.com/600x800?text=No+Image'];
  }

  let presetSizes: string[] = [];
  try {
    presetSizes = JSON.parse(product.sizes || '[]');
  } catch (e) {
    // fallback
  }

  return (
    <div className="container product-detail-container">
      <div className="product-grid">
        {/* Image Gallery */}
        <div className="product-gallery">
          <div className="main-image-container">
            <img src={images[0]} alt={product.name} className="main-image" />
          </div>
          {images.length > 1 && (
            <div className="thumbnail-grid">
              {images.slice(1).map((img, idx) => (
                <div key={idx} className="thumbnail-container">
                  <img src={img} alt={`${product.name} thumbnail ${idx + 1}`} className="thumbnail-image" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Form */}
        <div className="product-info-panel">
          <p className="product-category">{product.category.name}</p>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-price-large">₹{product.price.toFixed(2)}</p>
          
          <div className="product-description">
            <p>{product.description || 'No description available for this product.'}</p>
          </div>

          <AddToCartForm 
            product={{
              id: product.id,
              name: product.name,
              price: product.price,
              image: images[0],
              categoryName: product.category.name
            }}
            presetSizes={presetSizes}
            customSizeEnabled={product.customSizeEnabled}
          />
        </div>
      </div>
    </div>
  );
}
