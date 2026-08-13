'use client';

import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { db } from '@/firebase/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useState, useEffect, use } from 'react';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const docRef = doc(db, 'products', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProduct(docSnap.data());
      } else {
        router.push('/admin/products');
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const price = parseFloat(formData.get('price') as string);
    const category = formData.get('category') as string;
    const gender = formData.get('gender') as string;
    const stock = parseInt(formData.get('stock') as string, 10);
    const image = formData.get('image') as string;

    const isAvailable = formData.get('isAvailable') === 'on';
    const customSizeEnabled = formData.get('customSizeEnabled') === 'on';

    try {
      await updateDoc(doc(db, 'products', id), {
        name: title,
        description,
        price,
        categoryId: category,
        gender: gender || null,
        stock: isNaN(stock) ? 0 : stock,
        isAvailable,
        customSizeEnabled,
        images: image ? `["${image}"]` : '[]', 
      });
      router.push('/admin/products');
      router.refresh();
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading product details...</div>;
  }

  if (!product) return null;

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

      <form onSubmit={handleSubmit} className="admin-form-container">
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

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
              <input 
                type="checkbox" 
                id="isAvailable" 
                name="isAvailable" 
                defaultChecked={product.isAvailable !== false}
                style={{ width: '1.2rem', height: '1.2rem' }}
              />
              <label htmlFor="isAvailable" className="form-label" style={{ marginBottom: 0 }}>Available for Purchase</label>
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="customSizeEnabled" 
                name="customSizeEnabled" 
                defaultChecked={product.customSizeEnabled !== false}
                style={{ width: '1.2rem', height: '1.2rem' }}
              />
              <label htmlFor="customSizeEnabled" className="form-label" style={{ marginBottom: 0 }}>Enable Custom Measurements (Custom Size)</label>
            </div>
          </div>

          <div className="admin-panel">
            <h2 className="panel-title">Organization</h2>
            
            <div className="form-group">
              <label htmlFor="category" className="form-label">Category</label>
              <select id="category" name="category" className="form-select" defaultValue={product.categoryId} required>
                <option value="">Select a category</option>
                <option value="newborn">Newborn Nooluket</option>
                <option value="traditional">Traditional</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="gender" className="form-label">Gender (For Newborn Nooluket)</label>
              <select id="gender" name="gender" className="form-select" defaultValue={product.gender || ""}>
                <option value="">Any / Unisex</option>
                <option value="boy">Boys</option>
                <option value="girl">Girls</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="image" className="form-label">Image URL</label>
              <input 
                type="text" 
                id="image" 
                name="image" 
                className="form-input" 
                placeholder="https://example.com/image.jpg or /image.jpg"
                defaultValue={(() => {
                  if (typeof product.images === 'string' && product.images.startsWith('[')) {
                    try {
                      const arr = JSON.parse(product.images);
                      return arr[0] || '';
                    } catch (e) {}
                  }
                  return product.images || '';
                })()}
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} disabled={saving}>
            <Save size={20} />
            {saving ? 'Updating...' : 'Update Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
