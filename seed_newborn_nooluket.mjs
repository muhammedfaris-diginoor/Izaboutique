import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, query, where, serverTimestamp } from "firebase/firestore";
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const publicDir = path.join(process.cwd(), 'public', 'Newborn Nooluket');
const boysDir = path.join(publicDir, 'Boys');
const girlsDir = path.join(publicDir, 'Girls');

async function seed() {
  console.log("Deleting old newborn products...");
  const q = query(collection(db, 'products'), where('categoryId', '==', 'newborn'));
  const snapshot = await getDocs(q);
  for (const doc of snapshot.docs) {
    await deleteDoc(doc.ref);
  }
  console.log(`Deleted ${snapshot.size} old products.`);

  let count = 0;

  // Process Boys
  if (fs.existsSync(boysDir)) {
    const files = fs.readdirSync(boysDir);
    for (const file of files) {
      if (!file.match(/\.(jpg|jpeg|png|webp)$/i)) continue;
      const match = file.match(/^B(\d+)-(\d+)\.(jpg|jpeg|png|webp)$/i);
      if (!match) {
        console.log(`Skipping: ${file}`);
        continue;
      }
      const [_, idStr, priceStr, ext] = match;
      const price = parseInt(priceStr, 10);
      
      const productData = {
        name: `Newborn Boy Dress ${idStr}`,
        description: `Beautiful traditional Nooluket dress for newborn boys.`,
        price: price,
        categoryId: "newborn",
        categoryName: "Newborn Nooluket",
        gender: "boy",
        imageUrl: `/Newborn Nooluket/Boys/${file}`,
        isAvailable: true,
        requiresMeasurements: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await addDoc(collection(db, 'products'), productData);
      console.log(`Added boy product: ${idStr} - ₹${price}`);
      count++;
    }
  }

  // Process Girls
  if (fs.existsSync(girlsDir)) {
    const files = fs.readdirSync(girlsDir);
    for (const file of files) {
      if (!file.match(/\.(jpg|jpeg|png|webp)$/i)) continue;
      // Also match files that might just be G02-850.jpeg or G18-780.jpg
      const match = file.match(/^G(\d+)-(\d+)\.(jpg|jpeg|png|webp)$/i);
      if (!match) {
        console.log(`Skipping: ${file}`);
        continue;
      }
      const [_, idStr, priceStr, ext] = match;
      const price = parseInt(priceStr, 10);
      
      const productData = {
        name: `Newborn Girl Dress ${idStr}`,
        description: `Beautiful traditional Nooluket dress for newborn girls.`,
        price: price,
        categoryId: "newborn",
        categoryName: "Newborn Nooluket",
        gender: "girl",
        imageUrl: `/Newborn Nooluket/Girls/${file}`,
        isAvailable: true,
        requiresMeasurements: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await addDoc(collection(db, 'products'), productData);
      console.log(`Added girl product: ${idStr} - ₹${price}`);
      count++;
    }
  }

  console.log(`Successfully added ${count} products.`);
  process.exit(0);
}

seed();
