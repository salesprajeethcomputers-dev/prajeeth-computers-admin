import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, firebaseReady, storage } from '../firebase/config.js';

function assertFirebase() {
  if (!firebaseReady) throw new Error('Firebase is not configured.');
}

function normalizeProduct(payload) {
  const stock = Number(payload.stock || 0);
  const imageUrl = payload.imageUrl || '';
  return {
    name: payload.name.trim(),
    brand: payload.brand.trim(),
    category: payload.category,
    price: Number(payload.price || 0),
    discountPrice: Number(payload.discountPrice || 0),
    stock,
    quantity: stock,
    description: payload.description.trim(),
    specifications: payload.specifications.trim(),
    featured: Boolean(payload.featured),
    imageUrl,
    images: imageUrl ? [imageUrl] : [],
  };
}

export function uploadProductImage(file, onProgress) {
  assertFirebase();
  const path = `products/${Date.now()}-${file.name}`;
  const imageRef = ref(storage, path);
  const task = uploadBytesResumable(imageRef, file);

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(progress);
      },
      reject,
      async () => resolve(await getDownloadURL(task.snapshot.ref)),
    );
  });
}

export async function createProduct(payload) {
  assertFirebase();
  await addDoc(collection(db, 'products'), {
    ...normalizeProduct(payload),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateProduct(productId, payload) {
  assertFirebase();
  await updateDoc(doc(db, 'products', productId), {
    ...normalizeProduct(payload),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(productId) {
  assertFirebase();
  await deleteDoc(doc(db, 'products', productId));
}

export async function getProduct(productId) {
  assertFirebase();
  const snapshot = await getDoc(doc(db, 'products', productId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function updateProductStock(productId, stock) {
  assertFirebase();
  await updateDoc(doc(db, 'products', productId), {
    stock: Number(stock || 0),
    quantity: Number(stock || 0),
    updatedAt: serverTimestamp(),
  });
}
