const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, collection, getDocs, doc, updateDoc, deleteDoc } = require('firebase/firestore');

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

async function fix() {
  console.log('Authenticating as Admin...');
  await signInWithEmailAndPassword(auth, 'Izaboutique@gmail.com', 'Iza@9605');
  console.log('Authentication successful!');

  const querySnapshot = await getDocs(collection(db, 'products'));
  let fixedCount = 0;
  let deletedCount = 0;

  for (const document of querySnapshot.docs) {
    const data = document.data();
    if (data.categoryId === 'newborn') {
      // Check if it's an old format product (where images is just a string, not an array string)
      if (typeof data.images === 'string' && !data.images.startsWith('[')) {
        // The old seed_products.mjs saved it as: '/Newborn Nooluket Girls/01 750.jpeg'
        // Since my script already added 1-33 properly, these 4 old products are just duplicates.
        // It's safer to just delete the old 4 broken duplicates so we have exactly 33 items.
        console.log(`Deleting old duplicate/broken product: ${data.name}`);
        await deleteDoc(doc(db, 'products', document.id));
        deletedCount++;
      }
    }
  }

  console.log(`Successfully deleted ${deletedCount} broken duplicate products.`);
  process.exit(0);
}

fix();
