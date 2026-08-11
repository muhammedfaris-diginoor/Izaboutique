import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import { notFound } from 'next/navigation';

export const revalidate = 60;

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Try to find category by name or ID. In this mock, we assume `id` from URL might map to name (e.g. newborn -> Newborn Nooluket)
  // Let's do a simple case-insensitive search or just search by name
  
  const categoryNameMap: Record<string, string> = {
    'newborn': 'Newborn Nooluket',
    'traditional': 'Traditional',
  };
  
  const mappedName = categoryNameMap[id.toLowerCase()] || id;
  
  const category = await prisma.category.findFirst({
    where: { 
      name: { contains: mappedName } // Simple fallback mapping
    }
  });

  if (!category) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h1 className="text-accent" style={{ fontSize: '2rem' }}>Category not found</h1>
      </div>
    );
  }

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, status: 'ACTIVE' },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', minHeight: '60vh' }}>
      <h1 className="text-accent" style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '1rem' }}>
        {category.name}
      </h1>
      {category.description && (
        <p className="text-secondary" style={{ textAlign: 'center', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
          {category.description}
        </p>
      )}
      
      {products.length === 0 ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>No products available in this category.</p>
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
