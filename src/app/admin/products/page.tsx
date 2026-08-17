'use client';

import Link from 'next/link';
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import { db } from '@/firebase/firebase';
import { collection, getDocs, deleteDoc, doc, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetchedProducts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(fetchedProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Failed to delete product.");
    }
  };

  const filteredProducts = products.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'newborn-boy') return p.categoryId === 'newborn' && p.gender === 'boy';
    if (filter === 'newborn-girl') return p.categoryId === 'newborn' && p.gender === 'girl';
    if (filter === 'traditional') return p.categoryId === 'traditional';
    return true;
  });

  return (
    <div>
      <div className="header-actions">
        <h1 className="admin-page-title">Products</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/admin/seed-newborn" className="btn btn-secondary">
            Sync Newborn Products
          </Link>
          <Link href="/admin/products/new" className="btn btn-primary">
            <Plus size={18} />
            Add New Product
          </Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setFilter('all')} 
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >All Products</button>
        <button 
          onClick={() => setFilter('newborn-boy')} 
          className={`btn ${filter === 'newborn-boy' ? 'btn-primary' : 'btn-secondary'}`}
        >Newborn Boys</button>
        <button 
          onClick={() => setFilter('newborn-girl')} 
          className={`btn ${filter === 'newborn-girl' ? 'btn-primary' : 'btn-secondary'}`}
        >Newborn Girls</button>
        <button 
          onClick={() => setFilter('traditional')} 
          className={`btn ${filter === 'traditional' ? 'btn-primary' : 'btn-secondary'}`}
        >Traditional</button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                  <p style={{ color: '#888', marginBottom: '1rem' }}>No products found.</p>
                  <Link href="/admin/products/new" className="btn btn-secondary btn-sm">
                    Create your first product
                  </Link>
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="product-cell">
                      <div className="product-image-placeholder">
                        {product.images ? (() => {
                          let imgSrc = product.images;
                          try {
                            if (typeof product.images === 'string' && product.images.trim().startsWith('[')) {
                              const arr = JSON.parse(product.images);
                              if (arr && arr.length > 0) imgSrc = arr[0];
                            }
                          } catch (e) {}
                          return <img src={imgSrc} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
                        })() : (
                          <ImageIcon size={20} />
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 500, color: '#fff' }}>{product.name}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {product.categoryId === 'newborn' 
                      ? `Newborn Nooluket (${product.gender === 'boy' ? 'Boys' : product.gender === 'girl' ? 'Girls' : 'Unisex'})`
                      : product.categoryId}
                  </td>
                  <td>₹{Number(product.price).toFixed(2)}</td>
                  <td>{product.stock}</td>
                  <td>
                    {product.isAvailable !== false ? (
                      <span className="badge badge-active">Active</span>
                    ) : (
                      <span className="badge" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>Unavailable</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/products/${product.id}/edit`} className="btn btn-secondary btn-sm" style={{ padding: '0.5rem' }}>
                        <Edit size={16} />
                      </Link>
                      <button onClick={() => handleDelete(product.id)} className="btn btn-secondary btn-sm" style={{ padding: '0.5rem', color: '#f87171' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
