'use client';

import { useState } from 'react';
import { db } from '@/firebase/firebase';
import { collection, addDoc, getDocs, deleteDoc, query, where, serverTimestamp } from '@firebase/firestore';

const newbornProducts = [
  {"id":"15","price":799,"file":"B15-799.jpeg","gender":"boy"},{"id":"01","price":795,"file":"B01-795.jpeg","gender":"boy"},{"id":"02","price":795,"file":"B02-795.jpeg","gender":"boy"},{"id":"03","price":795,"file":"B03-795.jpeg","gender":"boy"},{"id":"04","price":695,"file":"B04-695.jpeg","gender":"boy"},{"id":"05","price":795,"file":"B05-795.jpeg","gender":"boy"},{"id":"06","price":850,"file":"B06-850.jpeg","gender":"boy"},{"id":"07","price":795,"file":"B07-795.jpeg","gender":"boy"},{"id":"08","price":859,"file":"B08-859.jpeg","gender":"boy"},{"id":"09","price":850,"file":"B09-850.jpeg","gender":"boy"},{"id":"10","price":795,"file":"B10-795.jpeg","gender":"boy"},{"id":"11","price":795,"file":"B11-795.jpeg","gender":"boy"},{"id":"12","price":850,"file":"B12-850.jpeg","gender":"boy"},{"id":"13","price":1099,"file":"B13-1099.jpeg","gender":"boy"},{"id":"14","price":1099,"file":"B14-1099.jpeg","gender":"boy"},
  {"id":"18","price":780,"file":"G18-780.jpg","gender":"girl"},{"id":"01","price":750,"file":"G01-750.jpeg","gender":"girl"},{"id":"02","price":850,"file":"G02-850.jpeg","gender":"girl"},{"id":"03","price":750,"file":"G03-750.jpeg","gender":"girl"},{"id":"04","price":750,"file":"G04-750.jpeg","gender":"girl"},{"id":"05","price":650,"file":"G05-650.jpeg","gender":"girl"},{"id":"06","price":795,"file":"G06-795.jpeg","gender":"girl"},{"id":"07","price":795,"file":"G07-795.jpeg","gender":"girl"},{"id":"08","price":695,"file":"G08-695.jpeg","gender":"girl"},{"id":"09","price":660,"file":"G09-660.jpeg","gender":"girl"},{"id":"10","price":750,"file":"G10-750.jpeg","gender":"girl"},{"id":"11","price":895,"file":"G11-895.jpeg","gender":"girl"},{"id":"12","price":795,"file":"G12-795.jpeg","gender":"girl"},{"id":"13","price":899,"file":"G13-899.jpeg","gender":"girl"},{"id":"14","price":695,"file":"G14-695.jpeg","gender":"girl"},{"id":"15","price":799,"file":"G15-799.jpeg","gender":"girl"},{"id":"16","price":699,"file":"G16-699.jpeg","gender":"girl"},{"id":"17","price":795,"file":"G17-795.jpeg","gender":"girl"}
];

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
