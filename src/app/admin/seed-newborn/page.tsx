'use client';

import { useState } from 'react';
import { db } from '@/firebase/firebase';
import { collection, addDoc, getDocs, deleteDoc, query, where, serverTimestamp } from '@firebase/firestore';
import { scanNewbornProducts } from '@/actions/scan-products';

export default function SeedNewbornPage() {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, msg]);
  };

  const handleSeed = async () => {
    setLoading(true);
    setLogs(['Starting process...']);
    
    try {
      addLog('Scanning local folders for images...');
      const newbornProducts = await scanNewbornProducts();
      addLog(`Found ${newbornProducts.length} images on disk.`);

      addLog('Deleting old newborn products from database...');
      const q = query(collection(db, 'products'), where('categoryId', '==', 'newborn'));
      const snapshot = await getDocs(q);
      
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      addLog(`Deleted ${deletePromises.length} old products.`);

      addLog('Adding new products...');
      let added = 0;
      for (const item of newbornProducts) {
        const productData = {
          name: `Newborn ${item.gender === 'boy' ? 'Boy' : 'Girl'} Dress ${item.id}`,
          description: `Beautiful traditional Nooluket dress for newborn ${item.gender}s.`,
          price: item.price,
          categoryId: "newborn",
          categoryName: "Newborn Nooluket",
          gender: item.gender,
          images: `["/Newborn_Nooluket/${item.gender === 'boy' ? 'Boys' : 'Girls'}/${item.file}"]`,
          isAvailable: true,
          stock: 10,
          requiresMeasurements: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        
        await addDoc(collection(db, 'products'), productData);
        added++;
        addLog(`Added ${productData.name} - ₹${productData.price}`);
      }
      
      addLog(`Successfully added ${added} new products!`);
      addLog('DONE! You can now visit the Newborn Category on the website.');
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Seed Newborn Products</h1>
      <p>This will delete the old Newborn products from the database and add the new 33 Boy/Girl products based on the local folders.</p>
      
      <button 
        onClick={handleSeed}
        disabled={loading}
        style={{ padding: '0.75rem 1.5rem', background: '#333', color: 'white', border: 'none', cursor: 'pointer', marginTop: '1rem', borderRadius: '4px' }}
      >
        {loading ? 'Processing...' : 'Start Upload to Database'}
      </button>

      <div style={{ marginTop: '2rem', background: '#f5f5f5', padding: '1rem', borderRadius: '4px', height: '400px', overflowY: 'auto', fontFamily: 'monospace' }}>
        {logs.map((log, i) => (
          <div key={i}>{log}</div>
        ))}
      </div>
    </div>
  );
}
