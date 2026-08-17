import { NextResponse } from 'next/server';
import { db } from '@/firebase/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export async function GET() {
  try {
    const q = query(collection(db, 'products'), where('categoryId', '==', 'newborn'), where('gender', '==', 'boy'));
    const snapshot = await getDocs(q);
    
    let b21 = null;
    let b27 = null;

    snapshot.forEach(doc => {
      const data = doc.data();
      const imagesStr = typeof data.images === 'string' ? data.images : JSON.stringify(data.images);
      
      if (imagesStr.includes('B21-799.jpeg')) {
        b21 = { id: doc.id, ...data };
      }
      if (imagesStr.includes('B27-799.jpeg')) {
        b27 = { id: doc.id, ...data };
      }
    });

    return NextResponse.json({ b21, b27, totalBoys: snapshot.size });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
