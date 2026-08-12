import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

const firebaseConfig = {
  apiKey: 'AIzaSyCdYYMExdqiTj39dJ8XHL-j2Vs95iOoTa4',
  authDomain: 'iza-boutique.firebaseapp.com',
  projectId: 'iza-boutique',
  storageBucket: 'iza-boutique.firebasestorage.app',
  messagingSenderId: '432925549163',
  appId: '1:432925549163:web:7b3ef99c50d2d63321472e'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const publicDir = path.join(process.cwd(), 'public', 'Newborn Nooluket Girls');

async function seed() {
  try {
    console.log('Authenticating as Admin...');
    await signInWithEmailAndPassword(auth, 'Izaboutique@gmail.com', 'Iza@9605');
    console.log('Authentication successful!');

    const files = fs.readdirSync(publicDir);
    let count = 0;
    
    for (const file of files) {
      if (!file.endsWith('.jpeg') && !file.endsWith('.jpg') && !file.endsWith('.png')) continue;
      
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
      console.log('Added:', file, 'Price:', price);
      count++;
    }
    
    console.log('Successfully seeded', count, 'products!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
}

seed();
