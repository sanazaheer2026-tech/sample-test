import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  CategoryInfo,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  SavedAddress,
  UserProfile,
} from '../types';
import { db, handleFirestoreError, OperationType, storage } from './firebase';

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export async function fetchProductsFromFirestore(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, 'products'));
    const items: Product[] = [];
    snap.forEach((docSnap) => {
      items.push(docSnap.data() as Product);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function upsertProductInFirestore(product: Product, isNew: boolean): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const payload = {
      ...product,
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'products', product.id), payload);
    } else {
      const existingSnap = await getDoc(doc(db, 'products', product.id));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, 'products', product.id), {
          ...product,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const { id: _id, createdAt: _c, ...updatable } = payload as Record<string, unknown>;
        await updateDoc(doc(db, 'products', product.id), updatable);
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function seedCatalogToFirestore(products: Product[], categories: CategoryInfo[], coupons: Coupon[]): Promise<void> {
  for (const cat of categories) {
    try {
      await setDoc(doc(db, 'categories', cat.id), cat, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `categories/${cat.id}`);
    }
  }
  for (const prod of products) {
    await upsertProductInFirestore(prod, true);
  }
  for (const coupon of coupons) {
    try {
      await setDoc(doc(db, 'coupons', coupon.code), {
        ...coupon,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `coupons/${coupon.code}`);
    }
  }
}

export async function uploadProductImageFile(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `products/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

export async function ensureUserProfile(profile: {
  uid: string;
  displayName: string;
  email: string;
}): Promise<UserProfile> {
  const path = `users/${profile.uid}`;
  try {
    const refDoc = doc(db, 'users', profile.uid);
    const snap = await getDoc(refDoc);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const newProfile: UserProfile = {
      uid: profile.uid,
      displayName: profile.displayName.slice(0, 100),
      email: profile.email.slice(0, 160),
      savedAddresses: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(refDoc, newProfile);
    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserAddresses(uid: string, savedAddresses: SavedAddress[], phone?: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      savedAddresses: savedAddresses.slice(0, 5),
      updatedAt: serverTimestamp(),
    };
    if (typeof phone === 'string') {
      payload.phone = phone.slice(0, 30);
    }
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchWishlistFromFirestore(uid: string): Promise<string[]> {
  try {
    const snap = await getDoc(doc(db, 'wishlists', uid));
    if (!snap.exists()) return [];
    const data = snap.data() as { productIds?: string[] };
    return Array.isArray(data.productIds) ? data.productIds : [];
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `wishlists/${uid}`);
  }
}

export async function saveWishlistToFirestore(uid: string, productIds: string[]): Promise<void> {
  try {
    await setDoc(doc(db, 'wishlists', uid), {
      userId: uid,
      productIds: productIds.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `wishlists/${uid}`);
  }
}

export async function createOrderInFirestore(order: Order): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const payload = {
      id: order.id,
      orderNumber: order.orderNumber,
      userId: order.userId,
      customerName: order.customerName.slice(0, 120),
      customerEmail: order.customerEmail.slice(0, 160),
      customerPhone: order.customerPhone.slice(0, 30),
      shippingAddress: order.shippingAddress.slice(0, 250),
      city: order.city.slice(0, 100),
      region: order.region.slice(0, 100),
      postalCode: order.postalCode.slice(0, 20),
      country: order.country,
      shippingMethod: order.shippingMethod,
      currency: order.currency,
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      taxEstimate: order.taxEstimate,
      ...(order.discountCode ? { discountCode: order.discountCode.slice(0, 40) } : {}),
      discountAmount: order.discountAmount,
      total: order.total,
      items: order.items.slice(0, 50),
      paymentMode: order.paymentMode,
      paymentStatus: order.paymentStatus,
      status: order.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'orders', order.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserOrdersFromFirestore(uid: string): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), where('userId', '==', uid), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Order & { createdAt?: { toDate?: () => Date } };
      return {
        ...data,
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAllOrdersForAdmin(): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Order & { createdAt?: { toDate?: () => Date } };
      return {
        ...data,
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusInFirestore(orderId: string, status: OrderStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function fetchAllUsersForAdmin(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchCouponsForAdmin(): Promise<Coupon[]> {
  try {
    const snap = await getDocs(collection(db, 'coupons'));
    return snap.docs.map((d) => d.data() as Coupon);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'coupons');
  }
}

export async function saveCouponInFirestore(coupon: Coupon): Promise<void> {
  try {
    await setDoc(doc(db, 'coupons', coupon.code.toUpperCase()), {
      ...coupon,
      code: coupon.code.toUpperCase(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${coupon.code}`);
  }
}

export async function deleteCouponInFirestore(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'coupons', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `coupons/${code}`);
  }
}

export async function subscribeNewsletterInFirestore(email: string): Promise<void> {
  const id = makeDocId('sub');
  try {
    await setDoc(doc(db, 'newsletterSubscribers', id), {
      email: email.trim().toLowerCase().slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `newsletterSubscribers/${id}`);
  }
}

export async function submitContactMessageInFirestore(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = makeDocId('msg');
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().toLowerCase().slice(0, 160),
      subject: payload.subject.trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export async function fetchReviewsForProduct(productId: string): Promise<Review[]> {
  try {
    const q = query(collection(db, 'reviews'), where('productId', '==', productId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Review & { createdAt?: { toDate?: () => Date } };
      return {
        ...data,
        id: d.id,
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitProductReview(review: {
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const id = makeDocId('rev');
  try {
    await setDoc(doc(db, 'reviews', id), {
      productId: review.productId,
      userId: review.userId,
      authorName: review.authorName.trim().slice(0, 80),
      rating: review.rating,
      comment: review.comment.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function fetchContactMessagesForAdmin(): Promise<
  Array<{ id: string; name: string; email: string; subject: string; message: string; createdAtIso: string }>
> {
  try {
    const snap = await getDocs(collection(db, 'contactMessages'));
    return snap.docs.map((d) => {
      const data = d.data() as {
        name: string;
        email: string;
        subject: string;
        message: string;
        createdAt?: { toDate?: () => Date };
      };
      return {
        id: d.id,
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactMessages');
  }
}

export async function fetchNewsletterSubscribersForAdmin(): Promise<
  Array<{ id: string; email: string; createdAtIso: string }>
> {
  try {
    const snap = await getDocs(collection(db, 'newsletterSubscribers'));
    return snap.docs.map((d) => {
      const data = d.data() as { email: string; createdAt?: { toDate?: () => Date } };
      return {
        id: d.id,
        email: data.email,
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'newsletterSubscribers');
  }
}
