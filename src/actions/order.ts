import { db, auth } from '@/firebase/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, runTransaction } from 'firebase/firestore';
import { CartItem, CheckoutData } from '@/context/CartContext';

export async function createOrder(cart: CartItem[], checkoutData: CheckoutData) {
  try {
    const subtotal = cart.reduce((acc, item) => acc + (Number(item.product.price) * item.quantity), 0);
    const total = subtotal + Number(checkoutData.deliveryCharge);
    
    // Generate order number via transaction
    const counterRef = doc(db, 'metadata', 'orderCounter');
    const orderSequence = await runTransaction(db, async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      let newCount = 1400; // Default start value
      
      if (counterDoc.exists()) {
        const data = counterDoc.data();
        const availableNumbers: number[] = data.availableNumbers || [];
        
        if (availableNumbers.length > 0) {
          // Sort ascending so we take the lowest available number
          availableNumbers.sort((a, b) => a - b);
          const reusedNumber = availableNumbers.shift()!;
          transaction.update(counterRef, { availableNumbers });
          return reusedNumber;
        } else {
          newCount = (data.count || 1400) + 1;
          transaction.update(counterRef, { count: newCount });
          return newCount;
        }
      } else {
        transaction.set(counterRef, { count: newCount, availableNumbers: [] });
        return newCount;
      }
    });

    const today = new Date();
    const dateStr = today.getFullYear().toString() + 
                   (today.getMonth() + 1).toString().padStart(2, '0') + 
                   today.getDate().toString().padStart(2, '0');
    const orderNumber = `IZA-${dateStr}-${orderSequence}`;

    // Calculate WhatsApp Message
    let msg = `*IZA BOUTIQUE ORDER*\n\n`;
    msg += `Order ID: ${orderNumber}\n\n`;
    
    if (checkoutData.address) {
      msg += `*Customer:*\n`;
      msg += `Name: ${checkoutData.address.name}\n`;
      msg += `Phone: ${checkoutData.address.phone}\n\n`;
      
      msg += `*Complete Delivery Address:*\n`;
      msg += `Address: ${checkoutData.address.address}\n`;
      msg += `City / Town: ${checkoutData.address.city}\n`;
      msg += `District: ${checkoutData.address.district}\n`;
      msg += `State: ${checkoutData.address.state}\n`;
      msg += `Pincode: ${checkoutData.address.pincode}\n\n`;
    }

    msg += `*Products:*\n\n`;
    
    const orderItemsData = cart.map(item => {
      const customMeasurementsStr = item.customMeasurements ? JSON.stringify(item.customMeasurements) : null;
      
      msg += `Product Name: ${item.product.name}\n`;
      if (item.size) msg += `Selected Baby Size: ${item.size}\n`;
      if (item.babyWeight) msg += `Baby Weight: ${item.babyWeight}kg\n`;
      if (item.customMeasurements) {
        msg += `Custom: `;
        const { chest, waist, length, shoulder, topLength, dhotiLength, weight, notes } = item.customMeasurements as any;
        if(chest) msg += `C:${chest} `;
        if(waist) msg += `W:${waist} `;
        if(length) msg += `L:${length} `;
        if(shoulder) msg += `S:${shoulder} `;
        if(topLength) msg += `Top:${topLength} `;
        if(dhotiLength) msg += `Dhoti:${dhotiLength} `;
        if(weight) msg += `Weight:${weight}kg `;
        if(notes) msg += `Notes: ${notes}`;
        msg += `\n`;
      }
      
      msg += `Quantity: ${item.quantity}\n`;
      
      let unitPrice = Number(item.product.price);
      let extraCharge = 0;
      if (item.size === '8 month - 1 year') {
        extraCharge = 100;
        unitPrice = unitPrice - 100;
      }
      
      msg += `Unit Price: ₹${unitPrice.toFixed(2)}\n`;
      if (extraCharge > 0) {
        msg += `Size Extra Charge: ₹${extraCharge.toFixed(2)}\n`;
      }
      msg += `Final Product Price: ₹${(Number(item.product.price) * item.quantity).toFixed(2)}\n\n`;
      
      return {
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.image || null,
        category: item.product.categoryName,
        size: item.size || null,
        babyWeight: item.babyWeight || null,
        customMeasurements: customMeasurementsStr,
        quantity: item.quantity,
        price: Number(item.product.price)
      };
    });

    msg += `*Delivery:*\n`;
    msg += `Delivery Method: ${checkoutData.deliveryMethod}\n`;
    msg += `Delivery Zone: ${checkoutData.deliveryZoneName || 'N/A'}\n`;
    msg += `Delivery Charge: ₹${Number(checkoutData.deliveryCharge).toFixed(2)}\n\n`;
    
    msg += `*Payment:*\n`;
    msg += `Payment Method: ${checkoutData.paymentMethodName || 'Not recorded'}\n\n`;

    msg += `*Price:*\n`;
    msg += `Subtotal: ₹${subtotal.toFixed(2)}\n`;
    msg += `Delivery Charge: ₹${Number(checkoutData.deliveryCharge).toFixed(2)}\n`;
    msg += `Total: ₹${total.toFixed(2)}\n`;

    const encodedMessage = encodeURIComponent(msg);
    const whatsappLink = `https://wa.me/919605737160?text=${encodedMessage}`;

    // Get current user if logged in
    const currentUser = auth.currentUser;
    const userId = currentUser ? currentUser.uid : null;

    // Create Order in DB
    const orderRef = await addDoc(collection(db, 'orders'), {
      orderNumber,
      subtotal,
      deliveryMethodId: checkoutData.deliveryMethodId || null,
      deliveryMethod: checkoutData.deliveryMethod,
      deliveryZoneId: checkoutData.deliveryZoneId || null,
      deliveryZoneName: checkoutData.deliveryZoneName || null,
      deliveryCharge: Number(checkoutData.deliveryCharge),
      paymentMethodId: checkoutData.paymentMethodId || null,
      paymentMethodName: checkoutData.paymentMethodName || 'Payment method not recorded',
      total,
      orderStatus: 'Confirmation Pending',
      paymentStatus: 'pending',
      whatsappStatus: 'WhatsApp Sent',
      whatsappLink,
      items: orderItemsData,
      address: checkoutData.address || null,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    // Decrement stock for each item
    for (const item of cart) {
      if (item.product.id) {
        try {
          const productRef = doc(db, 'products', item.product.id);
          const productSnap = await getDoc(productRef);
          
          if (productSnap.exists()) {
            const currentStock = productSnap.data().stock || 0;
            const newStock = Math.max(0, currentStock - item.quantity);
            
            await updateDoc(productRef, {
              stock: newStock,
              isAvailable: newStock > 0 ? (productSnap.data().isAvailable !== false) : false
            });
          }
        } catch (stockError) {
          console.error(`Failed to update stock for product ${item.product.id}`, stockError);
          // Non-blocking: continue even if one stock update fails
        }
      }
    }

    return { success: true, orderId: orderRef.id, whatsappLink };
  } catch (error) {
    console.error('Failed to create order:', error);
    return { success: false, error: 'Failed to create order' };
  }
}

export async function deleteOrderAtomic(orderId: string, orderNumber: string) {
  try {
    const parts = orderNumber ? orderNumber.split('-') : [];
    let sequenceToRelease: number | null = null;
    if (parts.length === 3) {
      const parsed = parseInt(parts[2], 10);
      if (!isNaN(parsed)) {
        sequenceToRelease = parsed;
      }
    }

    await runTransaction(db, async (transaction) => {
      const counterRef = doc(db, 'metadata', 'orderCounter');
      let counterDoc = null;
      
      // READS MUST COME BEFORE WRITES IN FIRESTORE TRANSACTIONS
      if (sequenceToRelease !== null) {
        counterDoc = await transaction.get(counterRef);
      }

      // WRITES
      const orderRef = doc(db, 'orders', orderId);
      transaction.delete(orderRef);

      if (sequenceToRelease !== null && counterDoc && counterDoc.exists()) {
        const data = counterDoc.data();
        const availableNumbers: number[] = data.availableNumbers || [];
        if (!availableNumbers.includes(sequenceToRelease)) {
          availableNumbers.push(sequenceToRelease);
          transaction.update(counterRef, { availableNumbers });
        }
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to delete order and release number:", error);
    return { success: false, error: 'Failed to delete order' };
  }
}
