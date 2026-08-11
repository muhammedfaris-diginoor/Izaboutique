'use server';

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createProduct(formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const category = formData.get('category') as string;
  const stock = parseInt(formData.get('stock') as string, 10);
  const image = formData.get('image') as string;

  if (!title || !description || isNaN(price) || !category) {
    throw new Error('Missing required fields');
  }

  await prisma.product.create({
    data: {
      name: title,
      description,
      price,
      categoryId: category,
      stock: isNaN(stock) ? 0 : stock,
      images: image ? image : '', // Simple string for now
    }
  });

  revalidatePath('/admin/products');
  redirect('/admin/products');
}

export async function getProducts() {
  try {
    return await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return [];
  }
}

export async function updateProduct(id: string, formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const price = parseFloat(formData.get('price') as string);
  const category = formData.get('category') as string;
  const stock = parseInt(formData.get('stock') as string, 10);
  const image = formData.get('image') as string;

  if (!title || !description || isNaN(price) || !category) {
    throw new Error('Missing required fields');
  }

  await prisma.product.update({
    where: { id },
    data: {
      name: title,
      description,
      price,
      categoryId: category,
      stock: isNaN(stock) ? 0 : stock,
      images: image ? image : '', 
    }
  });

  revalidatePath('/admin/products');
  redirect('/admin/products');
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({
    where: { id }
  });
  revalidatePath('/admin/products');
}
