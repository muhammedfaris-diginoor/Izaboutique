'use server';

import fs from 'fs';
import path from 'path';

export async function scanNewbornProducts() {
  const newbornDir = path.join(process.cwd(), 'public', 'Newborn_Nooluket');
  const boysDir = path.join(newbornDir, 'Boys');
  const girlsDir = path.join(newbornDir, 'Girls');

  const products = [];
  
  if (fs.existsSync(boysDir)) {
    const boysFiles = fs.readdirSync(boysDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));
    for (const file of boysFiles) {
      const match = file.match(/([a-zA-Z0-9]+)-(\d+)\.(jpe?g|png)$/i);
      const price = match ? parseInt(match[2], 10) : 0;
      const id = match ? match[1].toUpperCase() : Math.random().toString(36).substring(7);
      products.push({ id, price, file, gender: 'boy' });
    }
  }

  if (fs.existsSync(girlsDir)) {
    const girlsFiles = fs.readdirSync(girlsDir).filter(f => f.endsWith('.jpeg') || f.endsWith('.jpg') || f.endsWith('.png'));
    for (const file of girlsFiles) {
      const match = file.match(/([a-zA-Z0-9]+)-(\d+)\.(jpe?g|png)$/i);
      const price = match ? parseInt(match[2], 10) : 0;
      const id = match ? match[1].toUpperCase() : Math.random().toString(36).substring(7);
      products.push({ id, price, file, gender: 'girl' });
    }
  }

  return products;
}
