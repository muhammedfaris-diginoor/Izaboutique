'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function updateOrderStatus(formData: FormData) {
  const id = formData.get('id') as string;
  const status = formData.get('status') as string;

  await prisma.order.update({
    where: { id },
    data: { orderStatus: status }
  });

  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${id}`);
}

export async function updatePaymentStatus(formData: FormData) {
  const id = formData.get('id') as string;
  const status = formData.get('status') as string;

  await prisma.order.update({
    where: { id },
    data: { paymentStatus: status }
  });

  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${id}`);
}

export async function updateWhatsAppStatus(formData: FormData) {
  const id = formData.get('id') as string;
  const status = formData.get('status') as string;

  await prisma.order.update({
    where: { id },
    data: { whatsappStatus: status }
  });

  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath('/admin'); // Update dashboard KPI
}
