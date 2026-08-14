import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import fs from 'fs';
import path from 'path';

// Firebase configuration from environment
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

const publicDir = path.join(process.cwd(), 'public');
const oldDir = path.join(publicDir, 'Newborn Nooluket Girls');
const newDir = path.join(publicDir, 'newborn-nooluket-girls');

async function seed() {
  console.log("Renaming directory...");
  if (fs.existsSync(oldDir)) {
    fs.renameSync(oldDir, newDir);
  } else if (!fs.existsSync(newDir)) {
    console.error("Directory not found.");
    return;
  }

  const files = fs.readdirSync(newDir);
  let count = 0;

  for (const file of files) {
    if (!file.match(/\.(jpg|jpeg|png|webp)$/i)) continue;

    // Parse filename like "01 750.jpeg" or "05-650.jpeg"
    // Match the number part (01) and price part (750)
    const match = file.match(/^(\d+)[- ](\d+)\.(jpg|jpeg|png|webp)$/i);
    if (!match) {
      console.log(`Skipping file with unrecognized format: ${file}`);
      continue;
    }

    const [_, idStr, priceStr, ext] = match;
    const price = parseInt(priceStr, 10);
    
    // Rename file to be URL safe
    const newFileName = `${idStr}-${price}.${ext.toLowerCase()}`;
    const oldFilePath = path.join(newDir, file);
    const newFilePath = path.join(newDir, newFileName);
    
    if (file !== newFileName) {
      fs.renameSync(oldFilePath, newFilePath);
    }

    const productData = {
      name: `Newborn Nooluket Dress ${idStr}`,
      description: `Beautiful traditional Nooluket dress for newborn girls.`,
      price: price,
      categoryId: "newborn",
      categoryName: "Newborn Nooluket",
      imageUrl: `/newborn-nooluket-girls/${newFileName}`,
      isAvailable: true,
      requiresMeasurements: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'products'), productData);
      console.log(`Added product: ${productData.name} - ₹${price}`);
      count++;
    } catch (e) {
      console.error(`Failed to add product ${productData.name}`, e);
    }
  }

  console.log(`Successfully added ${count} products.`);
  process.exit(0);
}

seed();
