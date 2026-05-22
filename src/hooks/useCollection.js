import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, firebaseReady } from '../firebase/config.js';

export function useCollection(collectionName, options = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!firebaseReady) {
      setItems([]);
      setError('Firebase is not configured. Add VITE_FIREBASE_* environment variables.');
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const ref = collection(db, collectionName);
    const q = options.orderBy ? query(ref, orderBy(options.orderBy, options.direction || 'desc')) : ref;

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setItems(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
        setError('');
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [collectionName, options.direction, options.orderBy]);

  return { items, loading, error };
}
