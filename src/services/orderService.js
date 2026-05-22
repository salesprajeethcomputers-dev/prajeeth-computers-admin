import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, firebaseReady } from '../firebase/config.js';

export async function updateOrderStatus(orderId, status) {
  if (!firebaseReady) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    orderStatus: status,
    updatedAt: serverTimestamp(),
  });
}
