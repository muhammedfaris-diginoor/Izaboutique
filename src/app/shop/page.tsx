import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';

export const revalidate = 60;

export default async function ShopPage() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', minHeight: '60vh' }}>
      <h1 className="text-accent" style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem' }}>
        All Collection
      </h1>
      
      {products.length === 0 ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>No products available yet.</p>
      ) : (
        <div className="grid grid-cols-4 gap-8">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
