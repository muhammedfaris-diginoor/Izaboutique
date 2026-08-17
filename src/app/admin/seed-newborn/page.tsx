'use client';

import { useState } from 'react';
import { db } from '@/firebase/firebase';
import { collection, addDoc, getDocs, deleteDoc, query, where, serverTimestamp, doc, updateDoc } from '@firebase/firestore';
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

      addLog('Fetching existing newborn products from database...');
      const q = query(collection(db, 'products'), where('categoryId', '==', 'newborn'));
      const snapshot = await getDocs(q);
      
      const existingProducts = new Map<string, any>();
      snapshot.forEach(docSnap => {
        existingProducts.set(docSnap.id, { id: docSnap.id, ...docSnap.data() });
      });
      addLog(`Found ${existingProducts.size} existing newborn products in DB.`);

      addLog('Identifying products to add or update...');
      let added = 0;
      let updated = 0;
      let skipped = 0;
      
      for (const item of newbornProducts) {
        const imagePath = `/Newborn_Nooluket/${item.gender === 'boy' ? 'Boys' : 'Girls'}/${item.file}`;
        const expectedName = `Newborn ${item.gender === 'boy' ? 'Boy' : 'Girl'} Dress ${item.id}`;
        
        let existingProd: any = null;
        for (const [_, p] of Array.from(existingProducts.entries())) {
          let imgs = [];
          try {
            imgs = typeof p.images === 'string' && p.images.trim().startsWith('[') 
              ? JSON.parse(p.images) : [p.images];
          } catch(e) { imgs = [p.images]; }
          if (imgs.includes(imagePath) || p.name === expectedName) {
            existingProd = p;
            break;
          }
        }

        if (existingProd) {
          let imgs = [];
          try { imgs = typeof existingProd.images === 'string' && existingProd.images.trim().startsWith('[') ? JSON.parse(existingProd.images) : [existingProd.images]; } catch(e) { imgs = [existingProd.images]; }
          
          let needsUpdate = false;
          const updates: any = {};
          
          if (existingProd.price !== item.price) {
            updates.price = item.price;
            needsUpdate = true;
          }
          if (!imgs.includes(imagePath)) {
            updates.images = JSON.stringify([imagePath]);
            needsUpdate = true;
          }
          
          if (needsUpdate) {
            await updateDoc(doc(db, 'products', existingProd.id), updates);
            updated++;
            addLog(`UPDATED: ${expectedName} - ₹${item.price}`);
          } else {
            skipped++;
            // addLog(`SKIPPED: ${expectedName} (Duplicate/No Change)`);
          }
        } else {
          const productData = {
            name: expectedName,
            description: `Beautiful traditional Nooluket dress for newborn ${item.gender}s.`,
            price: item.price,
            categoryId: "newborn",
            categoryName: "Newborn Nooluket",
            gender: item.gender,
            images: JSON.stringify([imagePath]),
            isAvailable: true,
            stock: 10,
            requiresMeasurements: false,
            customSizeEnabled: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          
          await addDoc(collection(db, 'products'), productData);
          added++;
          addLog(`CREATED: ${productData.name} - ₹${productData.price}`);
        }
      }
      
      addLog('=============================================');
      addLog(`REPORT:`);
      addLog(`LOCAL IMAGES FOUND: ${newbornProducts.length}`);
      addLog(`NEW FIREBASE PRODUCTS CREATED: ${added}`);
      addLog(`EXISTING PRODUCTS UPDATED: ${updated}`);
      addLog(`DUPLICATES SKIPPED: ${skipped}`);
      addLog('=============================================');
      addLog('DONE! You can now verify the live Vercel website.');
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Sync Newborn Products</h1>
      <p>This will scan the local folders and safely add any new products to the database without deleting your existing products or stocks.</p>
      
      <button 
        onClick={handleSeed}
        disabled={loading}
        style={{ padding: '0.75rem 1.5rem', background: '#333', color: 'white', border: 'none', cursor: 'pointer', marginTop: '1rem', borderRadius: '4px' }}
      >
        {loading ? 'Processing...' : 'Sync Missing Products'}
      </button>

      <div style={{ marginTop: '2rem', background: '#f5f5f5', padding: '1rem', borderRadius: '4px', height: '400px', overflowY: 'auto', fontFamily: 'monospace' }}>
        {logs.map((log, i) => (
          <div key={i}>{log}</div>
        ))}
      </div>
    </div>
  );
}
