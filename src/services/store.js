import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../firebase/config';
import {
  SEED_USERS,
  SEED_PRODUCTS,
  SEED_EXCHANGES,
  SEED_RECYCLING_CONTENT,
  SEED_PICKUPS,
} from '../data/seedData';

const KEYS = {
  USERS: 'ecoloop_users',
  PRODUCTS: 'ecoloop_products',
  EXCHANGES: 'ecoloop_exchanges',
  RECYCLING: 'ecoloop_recycling',
  PICKUPS: 'ecoloop_pickups',
  CURRENT_USER: 'ecoloop_current_user',
};

function readLocal(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return [...seed];
    }
    return JSON.parse(raw);
  } catch {
    return [...seed];
  }
}

function writeLocal(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function initLocalStore() {
  if (!localStorage.getItem(KEYS.USERS)) writeLocal(KEYS.USERS, SEED_USERS);
  if (!localStorage.getItem(KEYS.PRODUCTS)) writeLocal(KEYS.PRODUCTS, SEED_PRODUCTS);
  if (!localStorage.getItem(KEYS.EXCHANGES)) writeLocal(KEYS.EXCHANGES, SEED_EXCHANGES);
  if (!localStorage.getItem(KEYS.RECYCLING)) writeLocal(KEYS.RECYCLING, SEED_RECYCLING_CONTENT);
  if (!localStorage.getItem(KEYS.PICKUPS)) writeLocal(KEYS.PICKUPS, SEED_PICKUPS);
}

function assertAuthenticated(actor) {
  if (!actor?.uid) {
    throw new Error('Authentication required.');
  }
}

function assertAdmin(actor) {
  assertAuthenticated(actor);
  if (actor.role !== 'admin') {
    throw new Error('Administrator privileges required.');
  }
}

// ---------- USERS ----------
export async function getUsers(actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
  }
  return readLocal(KEYS.USERS, SEED_USERS);
}

export async function getUserProfile(uid) {
  if (isFirebaseConfigured) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { uid: snap.id, ...snap.data() } : null;
  }
  const users = readLocal(KEYS.USERS, SEED_USERS);
  return users.find((u) => u.uid === uid) || null;
}

export async function saveUserProfile(uid, data) {
  // Never persist passwords in user profile documents
  const { password: _omitted, ...safeData } = data;
  if (isFirebaseConfigured) {
    await setDoc(doc(db, 'users', uid), safeData, { merge: true });
    return { uid, ...safeData };
  }
  const users = readLocal(KEYS.USERS, SEED_USERS);
  const idx = users.findIndex((u) => u.uid === uid);
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...safeData };
  } else {
    users.push({ uid, ...safeData });
  }
  writeLocal(KEYS.USERS, users);
  const current = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || 'null');
  if (current && current.uid === uid) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify({ ...current, ...safeData }));
  }
  return { uid, ...safeData };
}

export async function updateUserRole(_uid, _role, actor) {
  assertAdmin(actor);
  throw new Error('Role changes are disabled: only one fixed administrator account is allowed.');
}

export async function deleteUserRecord(uid, actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, 'users', uid));
    return;
  }
  const users = readLocal(KEYS.USERS, SEED_USERS).filter((u) => u.uid !== uid);
  writeLocal(KEYS.USERS, users);
}

// ---------- PRODUCTS ----------
export async function getProducts() {
  if (isFirebaseConfigured) {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const list = readLocal(KEYS.PRODUCTS, SEED_PRODUCTS);
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function uploadProductImage(file, userId) {
  if (!file) return '';
  if (isFirebaseConfigured && storage) {
    const storageRef = ref(storage, `products/${userId}/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  }
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function createProduct(productData, actor) {
  assertAuthenticated(actor);
  const payload = {
    ...productData,
    ownerId: actor.uid,
    ownerName: actor.name,
    status: productData.status || 'available',
    createdAt: new Date().toISOString(),
  };
  if (isFirebaseConfigured) {
    const docRef = await addDoc(collection(db, 'products'), payload);
    return { id: docRef.id, ...payload };
  }
  const products = readLocal(KEYS.PRODUCTS, SEED_PRODUCTS);
  const newItem = { id: `prod-${Date.now()}`, ...payload };
  products.unshift(newItem);
  writeLocal(KEYS.PRODUCTS, products);
  return newItem;
}

export async function updateProduct(id, updates, actor) {
  assertAuthenticated(actor);
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'products', id), updates);
    return;
  }
  const products = readLocal(KEYS.PRODUCTS, SEED_PRODUCTS);
  const target = products.find((p) => p.id === id);
  if (!target) throw new Error('Product not found.');
  if (target.ownerId !== actor.uid && actor.role !== 'admin') {
    throw new Error('Only the product owner or an admin can edit this product.');
  }
  const updated = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
  writeLocal(KEYS.PRODUCTS, updated);
}

export async function deleteProduct(id, actor) {
  assertAuthenticated(actor);
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, 'products', id));
    return;
  }
  const products = readLocal(KEYS.PRODUCTS, SEED_PRODUCTS);
  const target = products.find((p) => p.id === id);
  if (!target) return;
  if (target.ownerId !== actor.uid && actor.role !== 'admin') {
    throw new Error('Only the product owner or an admin can delete this product.');
  }
  writeLocal(
    KEYS.PRODUCTS,
    products.filter((p) => p.id !== id)
  );
}

// ---------- EXCHANGES ----------
export async function getExchanges(actor) {
  assertAuthenticated(actor);
  if (isFirebaseConfigured) {
    if (actor.role === 'admin') {
      const q = query(collection(db, 'exchanges'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    const [asOwnerSnap, asReqSnap] = await Promise.all([
      getDocs(query(collection(db, 'exchanges'), where('ownerId', '==', actor.uid))),
      getDocs(query(collection(db, 'exchanges'), where('requesterId', '==', actor.uid))),
    ]);
    const map = new Map();
    asOwnerSnap.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() }));
    asReqSnap.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() }));
    return [...map.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const list = readLocal(KEYS.EXCHANGES, SEED_EXCHANGES);
  const filtered =
    actor.role === 'admin'
      ? list
      : list.filter((e) => e.ownerId === actor.uid || e.requesterId === actor.uid);
  return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createExchangeRequest(exchangeData, actor) {
  assertAuthenticated(actor);
  if (exchangeData.ownerId === actor.uid) {
    throw new Error('You cannot request an exchange for your own product.');
  }
  const now = new Date().toISOString();
  const payload = {
    ...exchangeData,
    requesterId: actor.uid,
    requesterName: actor.name,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };
  if (isFirebaseConfigured) {
    const docRef = await addDoc(collection(db, 'exchanges'), payload);
    return { id: docRef.id, ...payload };
  }
  const exchanges = readLocal(KEYS.EXCHANGES, SEED_EXCHANGES);
  const newItem = { id: `ex-${Date.now()}`, ...payload };
  exchanges.unshift(newItem);
  writeLocal(KEYS.EXCHANGES, exchanges);
  return newItem;
}

export async function updateExchangeStatus(id, status, productId = null, actor) {
  assertAuthenticated(actor);
  const updatedAt = new Date().toISOString();

  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'exchanges', id), { status, updatedAt });
    if (status === 'completed' && productId) {
      await updateDoc(doc(db, 'products', productId), { status: 'exchanged' });
    }
    return;
  }

  const exchanges = readLocal(KEYS.EXCHANGES, SEED_EXCHANGES);
  const target = exchanges.find((ex) => ex.id === id);
  if (!target) throw new Error('Exchange request not found.');

  if ((status === 'accepted' || status === 'rejected') && target.ownerId !== actor.uid && actor.role !== 'admin') {
    throw new Error('Only the product receiver can accept or reject this exchange request.');
  }

  const next = exchanges.map((ex) =>
    ex.id === id ? { ...ex, status, updatedAt } : ex
  );
  writeLocal(KEYS.EXCHANGES, next);

  if (status === 'completed' && productId) {
    const products = readLocal(KEYS.PRODUCTS, SEED_PRODUCTS).map((p) =>
      p.id === productId ? { ...p, status: 'exchanged' } : p
    );
    writeLocal(KEYS.PRODUCTS, products);
  }
}

export async function deleteExchange(id, actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, 'exchanges', id));
    return;
  }
  const exchanges = readLocal(KEYS.EXCHANGES, SEED_EXCHANGES).filter((ex) => ex.id !== id);
  writeLocal(KEYS.EXCHANGES, exchanges);
}

// ---------- RECYCLING CONTENT ----------
export async function getRecyclingContent() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, 'recyclingContent'));
    if (snap.empty) return SEED_RECYCLING_CONTENT;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return readLocal(KEYS.RECYCLING, SEED_RECYCLING_CONTENT);
}

export async function createRecyclingContent(item, actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    const docRef = await addDoc(collection(db, 'recyclingContent'), item);
    return { id: docRef.id, ...item };
  }
  const list = readLocal(KEYS.RECYCLING, SEED_RECYCLING_CONTENT);
  const newItem = { id: `rec-${Date.now()}`, ...item };
  list.unshift(newItem);
  writeLocal(KEYS.RECYCLING, list);
  return newItem;
}

export async function deleteRecyclingContent(id, actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, 'recyclingContent', id));
    return;
  }
  const list = readLocal(KEYS.RECYCLING, SEED_RECYCLING_CONTENT).filter((r) => r.id !== id);
  writeLocal(KEYS.RECYCLING, list);
}

// ---------- PICKUP REQUESTS ----------
export async function getPickupRequests(actor) {
  if (!actor?.uid) return [];
  if (isFirebaseConfigured) {
    const q =
      actor.role === 'admin'
        ? query(collection(db, 'pickupRequests'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'pickupRequests'), where('userId', '==', actor.uid));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  const list = readLocal(KEYS.PICKUPS, SEED_PICKUPS);
  const scoped =
    actor.role === 'admin' ? list : list.filter((p) => p.userId === actor.uid);
  return [...scoped].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createPickupRequest(pickupData, actor) {
  assertAuthenticated(actor);
  const payload = {
    ...pickupData,
    userId: actor.uid,
    userName: actor.name,
    email: actor.email,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  if (isFirebaseConfigured) {
    const docRef = await addDoc(collection(db, 'pickupRequests'), payload);
    return { id: docRef.id, ...payload };
  }
  const list = readLocal(KEYS.PICKUPS, SEED_PICKUPS);
  const newItem = { id: `pick-${Date.now()}`, ...payload };
  list.unshift(newItem);
  writeLocal(KEYS.PICKUPS, list);
  return newItem;
}

export async function updatePickupStatus(id, status, actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'pickupRequests', id), { status });
    return;
  }
  const list = readLocal(KEYS.PICKUPS, SEED_PICKUPS).map((p) =>
    p.id === id ? { ...p, status } : p
  );
  writeLocal(KEYS.PICKUPS, list);
}

export async function deletePickupRequest(id, actor) {
  assertAdmin(actor);
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, 'pickupRequests', id));
    return;
  }
  const list = readLocal(KEYS.PICKUPS, SEED_PICKUPS).filter((p) => p.id !== id);
  writeLocal(KEYS.PICKUPS, list);
}

export { KEYS };
