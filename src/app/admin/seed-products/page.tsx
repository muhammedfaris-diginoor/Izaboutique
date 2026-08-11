'use client';

import { useState } from 'react';
import { db } from '@/firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const files = [
  "01 750.jpeg", "02 850.jpeg", "03 750.jpeg", "04 750.jpeg", "05-650.jpeg", 
  "06-795.jpeg", "07-795.jpeg", "08-695.jpeg", "09-660.jpeg", "10-750.jpeg", 
  "11-895.jpeg", "12-795.jpeg", "13-899.jpeg", "14-695.jpeg", "15-799.jpeg", 
  "16-699.jpeg", "17-795.jpeg", "18-795.jpeg", "19-795.jpeg", "20-795.jpeg", 
  "21-695.jpeg", "22-795.jpeg", "23-850.jpeg", "24-795.jpeg", "25-859.jpeg", 
  "26-850.jpeg", "27-795.jpeg", "28-795.jpeg", "29-850.jpeg", "30-1099.jpeg", 
  "31-1099.jpeg", "32-799.jpeg"
];

export default function SeedProducts() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');

  const seed = async () => {
    setLoading(true);
    let count = 0;
    try {
      for (const file of files) {
        const nameWithoutExt = file.replace(/\.(jpeg|jpg|png)$/i, '');
        const parts = nameWithoutExt.split(/[\s-]+/);
        
        let price = 0;
        let titleNum = parts[0];
        
        if (parts.length >= 2) {
          price = parseFloat(parts[parts.length - 1]);
        } else {
          price = 795;
        }
        
        const docData = {
          name: 'Newborn Nooluket Dress ' + titleNum,
          categoryId: 'newborn',
          description: 'Beautiful traditional newborn nooluket dress for girls.',
          price: price,
          images: '/Newborn Nooluket Girls/' + file,
          colours: '[]',
          sizes: '[]',
          customSizeEnabled: true,
          stock: 10,
          status: 'Active',
          featured: count < 4,
          new_arrival: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        
        await addDoc(collection(db, 'products'), docData);
        count++;
        setProgress(`Added ${count} of ${files.length}...`);
      }
      setProgress(`Success! Added all ${count} products.`);
    } catch (error: any) {
      console.error(error);
      setProgress(`Error: ${error.message}`);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Seed Products</h1>
      <button 
        onClick={seed} 
        disabled={loading}
        className="btn-primary"
        style={{ padding: '10px 20px', fontSize: '16px', marginTop: '20px', cursor: 'pointer' }}
      >
        {loading ? 'Seeding...' : 'Click to Upload 32 Products'}
      </button>
      <p style={{ marginTop: '20px' }}>{progress}</p>
    </div>
  );
}
