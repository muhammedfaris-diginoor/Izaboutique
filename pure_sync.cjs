const fs = require('fs');
const path = require('path');

const envContent = fs.readFileSync(path.join(process.cwd(), '.env'), 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
});

const API_KEY = env.NEXT_PUBLIC_FIREBASE_API_KEY;
const PROJECT_ID = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

async function sync() {
  console.log("Authenticating...");
  const authRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'Izaboutique@gmail.com',
      password: 'Iza@9605',
      returnSecureToken: true
    })
  });
  const authData = await authRes.json();
  if (!authData.idToken) {
    console.error("Auth failed:", authData);
    process.exit(1);
  }
  const token = authData.idToken;
  console.log("Authenticated.");

  const newbornDir = path.join(process.cwd(), 'public', 'Newborn_Nooluket');
  const boysDir = path.join(newbornDir, 'Boys');
  const girlsDir = path.join(newbornDir, 'Girls');
  const products = [];

  if (fs.existsSync(boysDir)) {
    const boysFiles = fs.readdirSync(boysDir).filter(f => f.match(/\.(jpeg|jpg|png)$/i));
    for (const file of boysFiles) {
      const match = file.match(/[A-Za-z]?(\d+)-(\d+)\./);
      const price = match ? parseInt(match[2], 10) : 0;
      const id = match ? match[1] : Math.random().toString(36).substring(7);
      products.push({ id, price, file, gender: 'boy' });
    }
  }
  if (fs.existsSync(girlsDir)) {
    const girlsFiles = fs.readdirSync(girlsDir).filter(f => f.match(/\.(jpeg|jpg|png)$/i));
    for (const file of girlsFiles) {
      const match = file.match(/[A-Za-z]?(\d+)-(\d+)\./);
      const price = match ? parseInt(match[2], 10) : 0;
      const id = match ? match[1] : Math.random().toString(36).substring(7);
      products.push({ id, price, file, gender: 'girl' });
    }
  }
  
  console.log(`Found ${products.length} local images.`);

  console.log("Fetching existing newborn products...");
  const queryRes = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'products' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'categoryId' },
            op: 'EQUAL',
            value: { stringValue: 'newborn' }
          }
        }
      }
    })
  });
  
  const docs = await queryRes.json();
  if (Array.isArray(docs)) {
    const deletePromises = docs.map(d => {
      if (!d.document) return null;
      return fetch(`https://firestore.googleapis.com/v1/${d.document.name}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }).filter(Boolean);
    await Promise.all(deletePromises);
    console.log(`Deleted ${deletePromises.length} old products.`);
  }

  console.log("Adding new products...");
  let added = 0;
  for (const item of products) {
    const name = `Newborn ${item.gender === 'boy' ? 'Boy' : 'Girl'} Dress ${item.id}`;
    const desc = `Beautiful traditional Nooluket dress for newborn ${item.gender}s.`;
    const imagePath = `["/Newborn_Nooluket/${item.gender === 'boy' ? 'Boys' : 'Girls'}/${item.file}"]`;

    const doc = {
      fields: {
        name: { stringValue: name },
        description: { stringValue: desc },
        price: { integerValue: item.price.toString() },
        categoryId: { stringValue: "newborn" },
        categoryName: { stringValue: "Newborn Nooluket" },
        gender: { stringValue: item.gender },
        images: { stringValue: imagePath },
        isAvailable: { booleanValue: true },
        stock: { integerValue: "10" },
        requiresMeasurements: { booleanValue: false },
        createdAt: { timestampValue: new Date().toISOString() },
        updatedAt: { timestampValue: new Date().toISOString() }
      }
    };

    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/products`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(doc)
    });
    if(!res.ok) {
        console.error("Failed to add", await res.text());
    } else {
        added++;
    }
  }

  console.log(`Successfully added ${added} products!`);
}
sync().catch(console.error);
