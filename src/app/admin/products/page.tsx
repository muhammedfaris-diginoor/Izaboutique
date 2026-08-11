import Link from 'next/link';
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import { getProducts, deleteProduct } from '../actions';

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div>
      <div className="header-actions">
        <h1 className="admin-page-title">Products</h1>
        <Link href="/admin/products/new" className="btn btn-primary">
          <Plus size={18} />
          Add New Product
        </Link>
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
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                  <p style={{ color: '#888', marginBottom: '1rem' }}>No products found.</p>
                  <Link href="/admin/products/new" className="btn btn-secondary btn-sm">
                    Create your first product
                  </Link>
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="product-cell">
                      <div className="product-image-placeholder">
                        <ImageIcon size={20} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 500, color: '#fff' }}>{product.name}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.categoryId}</td>
                  <td>${product.price.toFixed(2)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <span className="badge badge-active">Active</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/products/${product.id}/edit`} className="btn btn-secondary btn-sm" style={{ padding: '0.5rem' }}>
                        <Edit size={16} />
                      </Link>
                      <form action={deleteProduct.bind(null, product.id)}>
                        <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '0.5rem', color: '#f87171' }}>
                          <Trash2 size={16} />
                        </button>
                      </form>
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
