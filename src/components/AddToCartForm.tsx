'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { auth } from '@/firebase/firebase';

interface ProductInfo {
  id: string;
  name: string;
  price: number;
  image: string;
  categoryName: string;
}

interface AddToCartFormProps {
  product: ProductInfo;
  presetSizes: string[];
  customSizeEnabled: boolean;
  isBabyProduct?: boolean;
}

export default function AddToCartForm({ product, presetSizes, customSizeEnabled, isBabyProduct }: AddToCartFormProps) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [babyWeight, setBabyWeight] = useState<string>('');
  const [customMeasurements, setCustomMeasurements] = useState({
    chest: '',
    waist: '',
    length: '',
    shoulder: '',
    topLength: '',
    dhotiLength: '',
    weight: '',
    notes: ''
  });

  const [sizeMode, setSizeMode] = useState<'preset' | 'custom'>(presetSizes.length > 0 ? 'preset' : 'custom');

  const router = useRouter();

  const [actionType, setActionType] = useState<'cart' | 'order'>('cart');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!auth.currentUser) {
      alert('Please log in to purchase products.');
      router.push(`/login?redirect=/product/${product.id}`);
      return;
    }

    if (presetSizes.length > 0 && sizeMode === 'preset' && !selectedSize) {
      alert('Please select a size.');
      return;
    }

    if (sizeMode === 'preset' && selectedSize && isBabyProduct && !babyWeight.trim()) {
      alert("Please enter the baby's weight to continue.");
      return;
    }

    let measurements;
    if (customSizeEnabled && sizeMode === 'custom' && Object.values(customMeasurements).some(v => v !== '')) {
      measurements = {
        chest: customMeasurements.chest ? parseFloat(customMeasurements.chest) : undefined,
        waist: customMeasurements.waist ? parseFloat(customMeasurements.waist) : undefined,
        length: customMeasurements.length ? parseFloat(customMeasurements.length) : undefined,
        shoulder: customMeasurements.shoulder ? parseFloat(customMeasurements.shoulder) : undefined,
        topLength: customMeasurements.topLength ? parseFloat(customMeasurements.topLength) : undefined,
        dhotiLength: customMeasurements.dhotiLength ? parseFloat(customMeasurements.dhotiLength) : undefined,
        weight: customMeasurements.weight ? parseFloat(customMeasurements.weight) : undefined,
        notes: customMeasurements.notes || undefined,
      };
    }

    const cartId = `${product.id}-${sizeMode === 'preset' ? (selectedSize || 'nosize') : 'custom'}-${Date.now()}`;
    
    addToCart({
      cartId,
      product,
      size: sizeMode === 'preset' ? selectedSize : undefined,
      babyWeight: (isBabyProduct && sizeMode === 'preset' && babyWeight.trim()) ? babyWeight.trim() : undefined,
      customMeasurements: measurements,
      quantity: 1
    });

    if (actionType === 'cart') {
      alert('Added to cart!');
    } else {
      router.push('/cart');
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCustomMeasurements(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form className="add-to-cart-form" onSubmit={handleSubmit}>
      {presetSizes.length > 0 && customSizeEnabled && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button 
            type="button" 
            className={sizeMode === 'preset' ? 'btn-primary' : 'btn-outline'} 
            style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600 }}
            onClick={() => setSizeMode('preset')}
          >
            {isBabyProduct ? 'Baby Size' : 'Standard Size'}
          </button>
          <button 
            type="button" 
            className={sizeMode === 'custom' ? 'btn-primary' : 'btn-outline'} 
            style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600 }}
            onClick={() => {
              setSizeMode('custom');
              setSelectedSize(''); // clear selected size
            }}
          >
            Custom Measurements
          </button>
        </div>
      )}

      {presetSizes.length > 0 && sizeMode === 'preset' && (
        <div className="form-group">
          <label>{isBabyProduct ? 'Select Baby Size' : 'Select Size'}</label>
          <div className="size-options">
            {presetSizes.map(size => (
              <label key={size} className="size-option">
                <input 
                  type="radio" 
                  name="presetSize" 
                  value={size} 
                  checked={selectedSize === size}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  required={sizeMode === 'preset'}
                />
                <span className="size-label">{size}</span>
              </label>
            ))}
          </div>
          {isBabyProduct && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Note: Shoes are available only with dresses up to 3 months.
            </div>
          )}
          {isBabyProduct && selectedSize && (
            <div className="form-group" style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>
              <label htmlFor="babyWeightInput" className="form-label" style={{ fontWeight: 600, color: 'var(--accent)' }}>Baby Weight *</label>
              <input 
                id="babyWeightInput"
                type="text" 
                className="form-input" 
                placeholder="Enter baby's weight in kg" 
                value={babyWeight}
                onChange={(e) => setBabyWeight(e.target.value)}
                required={isBabyProduct && sizeMode === 'preset'}
                style={{ borderColor: 'var(--accent)', borderWidth: '2px' }}
              />
            </div>
          )}
        </div>
      )}

      {customSizeEnabled && (presetSizes.length === 0 || sizeMode === 'custom') && (
        <div className="custom-measurements card">
          <h3 className="custom-measurements-title">Custom Measurements</h3>
          <p className="text-secondary" style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>
            Provide exact measurements for a perfect custom fit.
          </p>
          
          {(product.categoryName?.toLowerCase().includes('newborn') || product.id?.toLowerCase().includes('newborn')) ? (
            product.name?.toLowerCase().includes('girl') ? (
              <div className="measurements-grid">
                <div className="measurement-input">
                  <label htmlFor="chest">Chest Round (inches)</label>
                  <input type="number" id="chest" name="chest" step="0.1" min="0" placeholder="e.g. 16" value={customMeasurements.chest} onChange={handleCustomChange} />
                </div>
                <div className="measurement-input">
                  <label htmlFor="length">Length (inches)</label>
                  <input type="number" id="length" name="length" step="0.1" min="0" placeholder="e.g. 14" value={customMeasurements.length} onChange={handleCustomChange} />
                </div>
                <div className="measurement-input">
                  <label htmlFor="weight">Weight (kg)</label>
                  <input type="number" id="weight" name="weight" step="0.1" min="0" placeholder="e.g. 3.5" value={customMeasurements.weight} onChange={handleCustomChange} />
                </div>
              </div>
            ) : (
              <div className="measurements-grid">
                <div className="measurement-input">
                  <label htmlFor="chest">Chest Round (inches)</label>
                  <input type="number" id="chest" name="chest" step="0.1" min="0" placeholder="e.g. 16" value={customMeasurements.chest} onChange={handleCustomChange} />
                </div>
                <div className="measurement-input">
                  <label htmlFor="topLength">Top Length (inches)</label>
                  <input type="number" id="topLength" name="topLength" step="0.1" min="0" placeholder="e.g. 8" value={customMeasurements.topLength} onChange={handleCustomChange} />
                </div>
                <div className="measurement-input">
                  <label htmlFor="dhotiLength">Dhoti Length (inches)</label>
                  <input type="number" id="dhotiLength" name="dhotiLength" step="0.1" min="0" placeholder="e.g. 8" value={customMeasurements.dhotiLength} onChange={handleCustomChange} />
                </div>
                <div className="measurement-input">
                  <label htmlFor="weight">Weight (kg)</label>
                  <input type="number" id="weight" name="weight" step="0.1" min="0" placeholder="e.g. 3.5" value={customMeasurements.weight} onChange={handleCustomChange} />
                </div>
              </div>
            )
          ) : (
            <div className="measurements-grid">
              <div className="measurement-input">
                <label htmlFor="chest">Chest (inches)</label>
                <input type="number" id="chest" name="chest" step="0.1" min="0" placeholder="e.g. 24" value={customMeasurements.chest} onChange={handleCustomChange} />
              </div>
              <div className="measurement-input">
                <label htmlFor="waist">Waist (inches)</label>
                <input type="number" id="waist" name="waist" step="0.1" min="0" placeholder="e.g. 22" value={customMeasurements.waist} onChange={handleCustomChange} />
              </div>
              <div className="measurement-input">
                <label htmlFor="length">Length (inches)</label>
                <input type="number" id="length" name="length" step="0.1" min="0" placeholder="e.g. 30" value={customMeasurements.length} onChange={handleCustomChange} />
              </div>
              <div className="measurement-input">
                <label htmlFor="shoulder">Shoulder (inches)</label>
                <input type="number" id="shoulder" name="shoulder" step="0.1" min="0" placeholder="e.g. 10" value={customMeasurements.shoulder} onChange={handleCustomChange} />
              </div>
              <div className="measurement-input">
                <label htmlFor="weight">Weight (kg)</label>
                <input type="number" id="weight" name="weight" step="0.1" min="0" placeholder="e.g. 15" value={customMeasurements.weight} onChange={handleCustomChange} />
              </div>
            </div>
          )}

          <div className="measurement-input" style={{ marginTop: '1rem' }}>
            <label htmlFor="notes">Additional Notes</label>
            <textarea id="notes" name="notes" rows={3} placeholder="Any specific requirements..." value={customMeasurements.notes} onChange={handleCustomChange}></textarea>
          </div>
        </div>
      )}

      <div className="form-actions" style={{ display: 'flex', gap: '1rem' }}>
        <button type="submit" onClick={() => setActionType('cart')} className="btn-outline add-to-cart-btn" style={{ flex: 1, padding: '1rem' }}>
          Add to Cart
        </button>
        <button type="submit" onClick={() => setActionType('order')} className="btn-primary add-to-cart-btn" style={{ flex: 1, padding: '1rem' }}>
          Order Now
        </button>
      </div>
    </form>
  );
}
