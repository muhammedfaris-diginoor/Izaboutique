const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');
const fs = require('fs');
const path = require('path');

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

const publicDir = path.join(process.cwd(), 'public');
const targetDir = path.join(publicDir, 'Newborn Nooluket Girls');

async function seed() {
  console.log('Authenticating as Admin...');
  await signInWithEmailAndPassword(auth, 'Izaboutique@gmail.com', 'Iza@9605');
  console.log('Authentication successful!');

  if (!fs.existsSync(targetDir)) {
    console.error("Directory not found.");
    process.exit(1);
  }

  const files = fs.readdirSync(targetDir);
  let count = 0;

  for (const file of files) {
    if (!file.match(/\.(jpg|jpeg|png|webp)$/i)) continue;

    // Parse filename like "01 750.jpeg" or "05-650.jpeg"
    const match = file.match(/^(\d+)[- ](\d+)\.(jpg|jpeg|png|webp)$/i);
    if (!match) {
      console.log(`Skipping file with unrecognized format: ${file}`);
      continue;
    }

    const [_, idStr, priceStr, ext] = match;
    const price = parseInt(priceStr, 10);
    
    // Rename file to be URL safe
    const newFileName = `${idStr}-${price}.${ext.toLowerCase()}`;
    const oldFilePath = path.join(targetDir, file);
    const newFilePath = path.join(targetDir, newFileName);
    
    if (file !== newFileName) {
      fs.renameSync(oldFilePath, newFilePath);
    }

    const docData = {
      name: `Newborn Nooluket Dress ${idStr}`,
      categoryId: 'newborn',
      description: 'Beautiful traditional newborn nooluket dress for girls.',
      price: price,
      images: `["/Newborn Nooluket Girls/${newFileName}"]`,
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

    try {
      await addDoc(collection(db, 'products'), docData);
      console.log(`Added product: ${docData.name} - ₹${price}`);
      count++;
    } catch (e) {
      console.error(`Failed to add product ${docData.name}`, e);
    }
  }

  console.log(`Successfully seeded ${count} products.`);
  process.exit(0);
}

seed();
