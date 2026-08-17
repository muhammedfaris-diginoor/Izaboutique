import { NextResponse } from 'next/server';
import { db } from '@/firebase/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export async function GET() {
  try {
    const q = query(collection(db, 'products'), where('categoryId', '==', 'newborn'), where('gender', '==', 'boy'));
    const snapshot = await getDocs(q);
    
    let active = 0;
    snapshot.forEach(doc => {
      if (doc.data().isAvailable !== false) active++;
    });

    return NextResponse.json({
      totalBoys: snapshot.size,
      activeBoys: active
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
