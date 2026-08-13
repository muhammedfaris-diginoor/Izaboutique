const { initializeApp } = require("firebase/app");
const { getFirestore, collection, addDoc, getDocs, deleteDoc, query, where, serverTimestamp } = require("firebase/firestore");
const { getAuth, signInWithEmailAndPassword } = require("firebase/auth");
const fs = require('fs');
const path = require('path');

const envContent = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf-8');
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
});

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const newbornDir = path.join(process.cwd(), 'public', 'Newborn_Nooluket');
const boysDir = path.join(newbornDir, 'Boys');
const girlsDir = path.join(newbornDir, 'Girls');

async function seed() {
  try {
    console.log("Signing in...");
    await signInWithEmailAndPassword(auth, 'Izaboutique@gmail.com', 'Iza@9605');
    console.log("Signed in successfully!");

    const products = [];
    
    if (fs.existsSync(boysDir)) {
      const boysFiles = fs.readdirSync(boysDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));
      for (const file of boysFiles) {
        const match = file.match(/[A-Za-z]?(\d+)-(\d+)\./);
        const price = match ? parseInt(match[2], 10) : 0;
        const id = match ? match[1] : Math.random().toString(36).substring(7);
        products.push({ id, price, file, gender: 'boy' });
      }
    }

    if (fs.existsSync(girlsDir)) {
      const girlsFiles = fs.readdirSync(girlsDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));
      for (const file of girlsFiles) {
        const match = file.match(/[A-Za-z]?(\d+)-(\d+)\./);
        const price = match ? parseInt(match[2], 10) : 0;
        const id = match ? match[1] : Math.random().toString(36).substring(7);
        products.push({ id, price, file, gender: 'girl' });
      }
    }

    console.log(`Found ${products.length} images on disk.`);

    console.log("Deleting old newborn products from database...");
    const q = query(collection(db, 'products'), where('categoryId', '==', 'newborn'));
    const snapshot = await getDocs(q);
    
    const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    console.log(`Deleted ${deletePromises.length} old products.`);

    console.log("Adding new products...");
    let added = 0;
    for (const item of products) {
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
    }
    
    console.log(`Finished! Successfully added ${added} products.`);
    process.exit(0);
  } catch (e) {
    console.error("Error:", e);
    process.exit(1);
  }
}

seed();
