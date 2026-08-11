import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { updateProduct } from '../../../actions';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id }
  });

  if (!product) {
    notFound();
  }

  const updateProductAction = updateProduct.bind(null, id);

  return (
    <div>
      <div className="header-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/admin/products" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </Link>
          <h1 className="admin-page-title">Edit Product</h1>
        </div>
      </div>

      <form action={updateProductAction} className="admin-form-container">
        <div className="admin-panel">
          <h2 className="panel-title">Basic Information</h2>
          
          <div className="form-group">
            <label htmlFor="title" className="form-label">Product Name</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              className="form-input" 
              placeholder="e.g. Traditional Red Pattu Pavadai"
              defaultValue={product.name}
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea 
              id="description" 
              name="description" 
              className="form-textarea" 
              placeholder="Describe the product material, design, and care instructions..."
              defaultValue={product.description || ''}
              required 
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="admin-panel">
            <h2 className="panel-title">Pricing & Inventory</h2>
            
            <div className="form-group">
              <label htmlFor="price" className="form-label">Price ($)</label>
              <input 
                type="number" 
                id="price" 
                name="price" 
                step="0.01" 
                min="0"
                className="form-input" 
                placeholder="0.00"
                defaultValue={product.price}
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock" className="form-label">Stock Quantity</label>
              <input 
                type="number" 
                id="stock" 
                name="stock" 
                min="0"
                className="form-input" 
                placeholder="0"
                defaultValue={product.stock}
                required 
              />
            </div>
          </div>

          <div className="admin-panel">
            <h2 className="panel-title">Organization</h2>
            
            <div className="form-group">
              <label htmlFor="category" className="form-label">Category</label>
              <select id="category" name="category" className="form-select" defaultValue={product.categoryId} required>
                <option value="">Select a category</option>
                <option value="Newborn Nooluket Girls">Newborn Nooluket Girls</option>
                <option value="Traditional">Traditional</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="image" className="form-label">Image URL</label>
              <input 
                type="url" 
                id="image" 
                name="image" 
                className="form-input" 
                placeholder="https://example.com/image.jpg"
                defaultValue={product.images || ''}
              />
              <span style={{ fontSize: '0.8rem', color: '#888', marginTop: '0.5rem', display: 'block' }}>
                For Phase 2, provide a direct URL to the product image.
              </span>
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }}>
            <Save size={20} />
            Update Product
          </button>
        </div>
      </form>
    </div>
  );
}
