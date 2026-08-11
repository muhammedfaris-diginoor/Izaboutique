'use server';

import { prisma } from '@/lib/prisma';
import { CartItem, CheckoutData } from '@/context/CartContext';

export async function createOrder(cart: CartItem[], checkoutData: CheckoutData) {
  try {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const total = subtotal + checkoutData.deliveryCharge;
    
    // Generate order number
    const orderNumber = 'IZA-' + Math.floor(100000 + Math.random() * 900000).toString();

    // Calculate WhatsApp Message
    let msg = `*New Order: ${orderNumber}*\n\n`;
    msg += `*Delivery:* ${checkoutData.deliveryMethod}\n`;
    
    if (checkoutData.address) {
      msg += `*Name:* ${checkoutData.address.name}\n`;
      msg += `*Phone:* ${checkoutData.address.phone}\n`;
      msg += `*Address:* ${checkoutData.address.address}, ${checkoutData.address.city}, ${checkoutData.address.state} - ${checkoutData.address.pincode}\n\n`;
    }

    msg += `*Items:*\n`;
    
    const orderItemsData = cart.map(item => {
      const customMeasurementsStr = item.customMeasurements ? JSON.stringify(item.customMeasurements) : null;
      
      msg += `- ${item.product.name} (Qty: ${item.quantity})\n`;
      if (item.size) msg += `  Size: ${item.size}\n`;
      if (item.customMeasurements) {
        msg += `  Custom: `;
        const { chest, waist, length, shoulder, notes } = item.customMeasurements;
        if(chest) msg += `C:${chest} `;
        if(waist) msg += `W:${waist} `;
        if(length) msg += `L:${length} `;
        if(shoulder) msg += `S:${shoulder} `;
        if(notes) msg += `Notes: ${notes}`;
        msg += `\n`;
      }
      
      return {
        productId: item.product.id,
        productName: item.product.name,
        category: item.product.categoryName,
        size: item.size,
        customMeasurements: customMeasurementsStr,
        quantity: item.quantity,
        price: item.product.price
      };
    });

    msg += `\n*Subtotal:* ₹${subtotal}\n`;
    msg += `*Delivery:* ₹${checkoutData.deliveryCharge}\n`;
    msg += `*Total:* ₹${total}\n\n`;
    msg += `Please confirm my order and share payment details.`;

    const encodedMessage = encodeURIComponent(msg);
    const whatsappLink = `https://wa.me/919605737160?text=${encodedMessage}`;

    // Create Order in DB
    const order = await prisma.order.create({
      data: {
        orderNumber,
        subtotal,
        deliveryMethod: checkoutData.deliveryMethod,
        deliveryCharge: checkoutData.deliveryCharge,
        total,
        items: {
          create: orderItemsData
        },
        address: checkoutData.address ? {
          create: checkoutData.address
        } : undefined
      }
    });

    return { success: true, orderId: order.id, whatsappLink };
  } catch (error) {
    console.error('Failed to create order:', error);
    return { success: false, error: 'Failed to create order' };
  }
}
