import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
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

const publicDir = path.join(process.cwd(), 'public', 'Newborn Nooluket Girls');

async function seed() {
  try {
    console.log('Authenticating...');
    const userCredential = await signInWithEmailAndPassword(auth, 'Izaboutique@gmail.com', 'Iza@9605');
    const token = await userCredential.user.getIdToken();
    console.log('Successfully authenticated!');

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
      
      const timestamp = new Date().toISOString();

      const docData = {
        fields: {
          name: { stringValue: 'Newborn Nooluket Dress ' + titleNum },
          categoryId: { stringValue: 'newborn' },
          description: { stringValue: 'Beautiful traditional newborn nooluket dress for girls.' },
          price: { doubleValue: price },
          images: { stringValue: '/Newborn Nooluket Girls/' + file },
          colours: { stringValue: '[]' },
          sizes: { stringValue: '[]' },
          customSizeEnabled: { booleanValue: true },
          stock: { integerValue: 10 },
          status: { stringValue: 'Active' },
          featured: { booleanValue: count < 4 },
          new_arrival: { booleanValue: true },
          createdAt: { timestampValue: timestamp },
          updatedAt: { timestampValue: timestamp }
        }
      };
      
      const response = await fetch('https://firestore.googleapis.com/v1/projects/iza-boutique/databases/(default)/documents/products', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(docData)
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('Failed to add product:', file, response.status, errText);
      } else {
        console.log('Successfully added:', file, 'Price:', price);
        count++;
      }
    }
    
    console.log('Successfully seeded', count, 'products via REST!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
}

seed();
