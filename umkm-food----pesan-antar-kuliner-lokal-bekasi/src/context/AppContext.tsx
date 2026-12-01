import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  DELIVERY_FEE,
  getMenuImage,
  MENU_CATALOG,
  RATING_LABELS,
  SERVICE_FEE,
} from '../data/menuData';
import {
  CartItem,
  ChatMessage,
  DeliveryAddress,
  FoodCategory,
  HomeSortMode,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  ReviewRecord,
  UserSession,
  ViewName,
} from '../types';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  view: ViewName;
  navigate: (next: ViewName) => void;
  session: UserSession;
  authReady: boolean;
  isCloudSynced: boolean;
  loginWithGoogle: () => Promise<boolean>;
  loginPrototype: (identifier: string, name?: string) => void;
  registerPrototype: (name: string, phone: string, email: string) => void;
  completeOtpVerification: () => void;
  logout: () => Promise<void>;

  // Catalog & Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategoryFilter: 'all' | FoodCategory;
  setSelectedCategoryFilter: (cat: 'all' | FoodCategory) => void;
  selectedPopularTag: string | null;
  setSelectedPopularTag: (tag: string | null) => void;
  sortMode: HomeSortMode;
  setSortMode: (mode: HomeSortMode) => void;
  selectedMenuItem: MenuItem;
  openMenuDetail: (item: MenuItem) => void;
  openSearchWithQuery: (q: string, category?: 'all' | FoodCategory) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  selectedCartItems: CartItem[];
  cartSelectedSubtotal: number;
  addToCart: (item: MenuItem, qty?: number) => Promise<void>;
  updateCartQuantity: (menuId: string, delta: number) => Promise<void>;
  toggleCartItemSelected: (menuId: string) => Promise<void>;
  toggleSelectAllCart: () => Promise<void>;
  removeFromCart: (menuId: string) => Promise<void>;
  buyNowItem: (item: MenuItem, qty?: number) => Promise<void>;
  proceedToCheckout: () => void;
  consumePostAuthRedirect: () => ViewName | null;

  // Address
  address: DeliveryAddress;
  saveAddress: (input: Omit<DeliveryAddress, 'id' | 'isDefault'>) => Promise<void>;

  // Checkout & Orders
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  selectedBank: string;
  setSelectedBank: (bank: string) => void;
  orders: OrderRecord[];
  activeOrder: OrderRecord | null;
  setActiveOrderId: (id: string | null) => void;
  placeOrder: () => Promise<void>;
  confirmOrderPayment: (orderId: string) => Promise<void>;
  expireOrderPayment: (orderId: string) => Promise<void>;
  regeneratePaymentCode: (orderId: string) => Promise<void>;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  reorderItems: (order: OrderRecord) => Promise<void>;
  deleteCompletedOrder: (orderId: string) => Promise<void>;

  // Reviews
  reviews: ReviewRecord[];
  submitReview: (orderId: string, rating: number, comment: string) => Promise<void>;

  // Chat
  csMessages: ChatMessage[];
  driverMessages: ChatMessage[];
  sendChatMessage: (channel: 'cs' | 'driver', text: string) => Promise<void>;

  // Toast notifications
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;
}

const DEFAULT_ADDRESS: DeliveryAddress = {
  id: 'rumah',
  label: 'Rumah',
  recipientName: 'Penerima pesanan',
  phone: '0812 3456 7890',
  fullAddress: 'Jl. Melati Raya No.12 Bekasi Timur',
  notes: 'Hubungi saya saat pesanan tiba',
  isDefault: true,
};

const DEFAULT_CS_MESSAGES: ChatMessage[] = [
  {
    id: 'cs-welcome-1',
    channel: 'cs',
    sender: 'agent',
    text: 'Halo! Ada yang bisa saya bantu terkait pembayaran, menu, atau pengantaran Anda?',
    createdAtMs: Date.now() - 60000,
  },
];

const DEFAULT_DRIVER_MESSAGES: ChatMessage[] = [
  {
    id: 'drv-welcome-1',
    channel: 'driver',
    sender: 'agent',
    text: 'Halo Kak, saya Eveline (VESPA PRIMAVERA · B 6226 KZ). Pesanan sudah saya ambil dari Ayam Geprek Kaliabang dan sedang menuju lokasi Anda.',
    createdAtMs: Date.now() - 45000,
  },
];

const LS_KEY = 'umkm_food_local_state_v1';

interface LocalPersistState {
  session: UserSession;
  cart: CartItem[];
  address: DeliveryAddress;
  orders: OrderRecord[];
  reviews: ReviewRecord[];
  csMessages: ChatMessage[];
  driverMessages: ChatMessage[];
}

function loadLocalState(): LocalPersistState {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalPersistState>;
      return {
        session: parsed.session ?? {
          mode: 'guest',
          uid: null,
          name: 'Tamu',
          email: '',
          phone: '',
          verifiedPhone: false,
        },
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        address: parsed.address ?? DEFAULT_ADDRESS,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        csMessages:
          Array.isArray(parsed.csMessages) && parsed.csMessages.length > 0
            ? parsed.csMessages
            : DEFAULT_CS_MESSAGES,
        driverMessages:
          Array.isArray(parsed.driverMessages) && parsed.driverMessages.length > 0
            ? parsed.driverMessages
            : DEFAULT_DRIVER_MESSAGES,
      };
    }
  } catch {
    // Ignore corrupt local storage
  }
  return {
    session: {
      mode: 'guest',
      uid: null,
      name: 'Tamu',
      email: '',
      phone: '',
      verifiedPhone: false,
    },
    cart: [],
    address: DEFAULT_ADDRESS,
    orders: [],
    reviews: [],
    csMessages: DEFAULT_CS_MESSAGES,
    driverMessages: DEFAULT_DRIVER_MESSAGES,
  };
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (typeof ts === 'number') {
    return ts;
  }
  return Date.now();
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLocal = useMemo(() => loadLocalState(), []);

  const [view, setView] = useState<ViewName>('home');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [session, setSession] = useState<UserSession>(initialLocal.session);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<'all' | FoodCategory>('all');
  const [selectedPopularTag, setSelectedPopularTag] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<HomeSortMode>('terdekat');
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem>(MENU_CATALOG[0]);

  const [cart, setCart] = useState<CartItem[]>(initialLocal.cart);
  const [address, setAddress] = useState<DeliveryAddress>(initialLocal.address);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [selectedBank, setSelectedBank] = useState<string>('BCA Virtual Account');
  const [orders, setOrders] = useState<OrderRecord[]>(initialLocal.orders);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(
    initialLocal.orders[0]?.id ?? null
  );
  const [reviews, setReviews] = useState<ReviewRecord[]>(initialLocal.reviews);
  const [csMessages, setCsMessages] = useState<ChatMessage[]>(initialLocal.csMessages);
  const [driverMessages, setDriverMessages] = useState<ChatMessage[]>(initialLocal.driverMessages);

  const [pendingRegister, setPendingRegister] = useState<{
    name: string;
    phone: string;
    email: string;
  } | null>(null);
  const [postAuthRedirect, setPostAuthRedirect] = useState<ViewName | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' | 'error' = 'info') => {
      setToast({ id: String(Date.now()), text, tone });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = useCallback((next: ViewName) => {
    if (next === 'home') {
      setPostAuthRedirect(null);
    }
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const consumePostAuthRedirect = useCallback((): ViewName | null => {
    const target = postAuthRedirect;
    setPostAuthRedirect(null);
    return target;
  }, [postAuthRedirect]);

  // Persist local fallback state when not in Firebase mode
  useEffect(() => {
    if (firebaseUser) return;
    try {
      const payload: LocalPersistState = {
        session,
        cart,
        address,
        orders,
        reviews,
        csMessages,
        driverMessages,
      };
      localStorage.setItem(LS_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [firebaseUser, session, cart, address, orders, reviews, csMessages, driverMessages]);

  // Listen to Firebase Auth state and bootstrap Firestore user document + real-time listeners
  useEffect(() => {
    let unsubAddresses: (() => void) | null = null;
    let unsubCart: (() => void) | null = null;
    let unsubOrders: (() => void) | null = null;
    let unsubReviews: (() => void) | null = null;
    let unsubCsChat: (() => void) | null = null;
    let unsubDriverChat: (() => void) | null = null;

    const cleanupListeners = () => {
      unsubAddresses?.();
      unsubCart?.();
      unsubOrders?.();
      unsubReviews?.();
      unsubCsChat?.();
      unsubDriverChat?.();
      unsubAddresses = null;
      unsubCart = null;
      unsubOrders = null;
      unsubReviews = null;
      unsubCsChat = null;
      unsubDriverChat = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      cleanupListeners();
      setFirebaseUser(user);

      if (!user) {
        setAuthReady(true);
        return;
      }

      const uid = user.uid;
      const userDocPath = `users/${uid}`;

      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid,
            name: (user.displayName || 'Pelanggan UMKM').slice(0, 100),
            email: (user.email || 'pelanggan@umkmfood.id').slice(0, 160),
            phone: DEFAULT_ADDRESS.phone,
            verifiedPhone: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const addrRef = doc(db, 'users', uid, 'addresses', 'rumah');
        const addrSnap = await getDoc(addrRef);
        if (!addrSnap.exists()) {
          const localAddr = loadLocalState().address;
          await setDoc(addrRef, {
            userId: uid,
            label: localAddr.label.slice(0, 40),
            recipientName: (localAddr.recipientName || user.displayName || 'Penerima pesanan').slice(0, 100),
            phone: localAddr.phone.slice(0, 24),
            fullAddress: localAddr.fullAddress.slice(0, 300),
            notes: localAddr.notes.slice(0, 200),
            isDefault: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        // Sync any local cart items added before login
        const localCart = loadLocalState().cart;
        if (localCart.length > 0) {
          for (const item of localCart) {
            const cartRef = doc(db, 'users', uid, 'cart', item.menuId);
            const existingCart = await getDoc(cartRef);
            if (!existingCart.exists()) {
              await setDoc(cartRef, {
                userId: uid,
                menuId: item.menuId,
                title: item.title.slice(0, 120),
                subtitle: item.subtitle.slice(0, 160),
                vendor: item.vendor.slice(0, 120),
                price: item.price,
                quantity: Math.min(99, Math.max(1, item.quantity)),
                selected: item.selected,
                category: item.category,
                imageKey: item.imageKey.slice(0, 80),
                updatedAt: serverTimestamp(),
              });
            }
          }
          localStorage.removeItem(LS_KEY);
        }

        setSession({
          mode: 'firebase',
          uid,
          name: user.displayName || 'Pelanggan UMKM',
          email: user.email || '',
          phone: DEFAULT_ADDRESS.phone,
          verifiedPhone: true,
        });

        // 1. Listen to addresses
        const addrPath = `users/${uid}/addresses`;
        unsubAddresses = onSnapshot(
          query(collection(db, addrPath), where('userId', '==', uid)),
          (snap) => {
            const list: DeliveryAddress[] = snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                label: String(data.label || 'Rumah'),
                recipientName: String(data.recipientName || 'Penerima pesanan'),
                phone: String(data.phone || '0812 3456 7890'),
                fullAddress: String(data.fullAddress || DEFAULT_ADDRESS.fullAddress),
                notes: String(data.notes || ''),
                isDefault: Boolean(data.isDefault),
              };
            });
            const def = list.find((a) => a.isDefault) || list[0];
            if (def) setAddress(def);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, addrPath)
        );

        // 2. Listen to cart
        const cartPath = `users/${uid}/cart`;
        unsubCart = onSnapshot(
          query(collection(db, cartPath), where('userId', '==', uid)),
          (snap) => {
            const list: CartItem[] = snap.docs.map((d) => {
              const data = d.data();
              const imageKey = String(data.imageKey || 'food_ayam_geprek');
              return {
                id: d.id,
                menuId: String(data.menuId || d.id),
                title: String(data.title || 'Menu UMKM'),
                subtitle: String(data.subtitle || ''),
                vendor: String(data.vendor || 'UMKM Bekasi'),
                price: Number(data.price || 0),
                quantity: Number(data.quantity || 1),
                selected: Boolean(data.selected),
                category: data.category === 'minuman' ? 'minuman' : 'makanan',
                imageKey,
                imageUrl: getMenuImage(imageKey),
              };
            });
            setCart(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, cartPath)
        );

        // 3. Listen to orders
        unsubOrders = onSnapshot(
          query(collection(db, 'orders'), where('userId', '==', uid)),
          (snap) => {
            const list: OrderRecord[] = snap.docs
              .map((d) => {
                const data = d.data();
                const createdMs = toMillis(data.createdAt);
                return {
                  id: d.id,
                  orderCode: String(data.orderCode || d.id),
                  status: (data.status as OrderStatus) || 'pending_payment',
                  paymentMethod: (data.paymentMethod === 'bca_va' ? 'bca_va' : 'qris') as PaymentMethod,
                  bankName: String(data.bankName || 'BCA Virtual Account'),
                  virtualAccount: String(data.virtualAccount || '126 0851 6363 7320'),
                  recipientName: String(data.recipientName || 'Penerima pesanan'),
                  phone: String(data.phone || '0812 3456 7890'),
                  deliveryAddress: String(data.deliveryAddress || DEFAULT_ADDRESS.fullAddress),
                  driverNotes: String(data.driverNotes || ''),
                  items: Array.isArray(data.items) ? data.items : [],
                  subtotal: Number(data.subtotal || 0),
                  deliveryFee: Number(data.deliveryFee || DELIVERY_FEE),
                  serviceFee: Number(data.serviceFee || SERVICE_FEE),
                  totalAmount: Number(data.totalAmount || 0),
                  driverName: String(data.driverName || 'Eveline'),
                  driverVehicle: String(data.driverVehicle || 'VESPA PRIMAVERA'),
                  driverPlate: String(data.driverPlate || 'B 6226 KZ'),
                  etaMinutes: Number(data.etaMinutes ?? 15),
                  hasReview: Boolean(data.hasReview),
                  createdAtMs: createdMs,
                  completedAtText: data.completedAt
                    ? new Date(toMillis(data.completedAt)).toLocaleString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      }) + ' WIB'
                    : undefined,
                };
              })
              .sort((a, b) => b.createdAtMs - a.createdAtMs);

            setOrders(list);
            setActiveOrderId((prev) => prev ?? list[0]?.id ?? null);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
        );

        // 4. Listen to reviews
        unsubReviews = onSnapshot(
          query(collection(db, 'reviews'), where('userId', '==', uid)),
          (snap) => {
            const list: ReviewRecord[] = snap.docs
              .map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  orderId: String(data.orderId || ''),
                  menuTitle: String(data.menuTitle || ''),
                  rating: Number(data.rating || 5),
                  ratingLabel: String(data.ratingLabel || 'Sangat baik'),
                  comment: String(data.comment || ''),
                  createdAtMs: toMillis(data.createdAt),
                };
              })
              .sort((a, b) => b.createdAtMs - a.createdAtMs);
            setReviews(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
        );

        // 5. Listen to CS & Driver chats
        const csPath = `users/${uid}/chats/cs/messages`;
        unsubCsChat = onSnapshot(
          query(collection(db, csPath), where('userId', '==', uid)),
          (snap) => {
            if (snap.empty) {
              setCsMessages(DEFAULT_CS_MESSAGES);
              return;
            }
            const list = snap.docs
              .map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  channel: 'cs' as const,
                  sender: data.sender === 'user' ? ('user' as const) : ('agent' as const),
                  text: String(data.text || ''),
                  createdAtMs: toMillis(data.createdAt),
                };
              })
              .sort((a, b) => a.createdAtMs - b.createdAtMs);
            setCsMessages(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, csPath)
        );

        const drvPath = `users/${uid}/chats/driver/messages`;
        unsubDriverChat = onSnapshot(
          query(collection(db, drvPath), where('userId', '==', uid)),
          (snap) => {
            if (snap.empty) {
              setDriverMessages(DEFAULT_DRIVER_MESSAGES);
              return;
            }
            const list = snap.docs
              .map((d) => {
                const data = d.data();
                return {
                  id: d.id,
                  channel: 'driver' as const,
                  sender: data.sender === 'user' ? ('user' as const) : ('agent' as const),
                  text: String(data.text || ''),
                  createdAtMs: toMillis(data.createdAt),
                };
              })
              .sort((a, b) => a.createdAtMs - b.createdAtMs);
            setDriverMessages(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, drvPath)
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userDocPath);
      } finally {
        setAuthReady(true);
      }
    });

    return () => {
      cleanupListeners();
      unsubAuth();
    };
  }, []);

  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk dengan Google. Data tersinkron ke database cloud.', 'success');
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Gagal terhubung ke Google Sign-In. Coba izinkan popup browser.', 'error');
      }
      return false;
    }
  }, [showToast]);

  const loginPrototype = useCallback(
    (identifier: string, name?: string) => {
      const displayName = name || (identifier.includes('@') ? identifier.split('@')[0] : 'Pelanggan Bekasi');
      setSession({
        mode: 'prototype',
        uid: null,
        name: displayName,
        email: identifier.includes('@') ? identifier : '',
        phone: identifier.includes('@') ? DEFAULT_ADDRESS.phone : identifier,
        verifiedPhone: true,
      });
      showToast('Masuk dalam mode sesi lokal. Hubungkan Google kapan saja untuk sinkronisasi cloud.', 'info');
      const target = postAuthRedirect || 'home';
      setPostAuthRedirect(null);
      navigate(target);
    },
    [navigate, postAuthRedirect, showToast]
  );

  const registerPrototype = useCallback(
    (name: string, phone: string, email: string) => {
      setPendingRegister({ name, phone, email });
      navigate('auth_otp');
    },
    [navigate]
  );

  const completeOtpVerification = useCallback(() => {
    if (pendingRegister) {
      setSession({
        mode: 'prototype',
        uid: null,
        name: pendingRegister.name,
        email: pendingRegister.email,
        phone: pendingRegister.phone,
        verifiedPhone: true,
      });
      setAddress((prev) => ({
        ...prev,
        recipientName: pendingRegister.name,
        phone: pendingRegister.phone,
      }));
    }
    navigate('auth_success');
  }, [navigate, pendingRegister]);

  const logout = useCallback(async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    setSession({
      mode: 'guest',
      uid: null,
      name: 'Tamu',
      email: '',
      phone: '',
      verifiedPhone: false,
    });
    setCart([]);
    setOrders([]);
    setReviews([]);
    setCsMessages(DEFAULT_CS_MESSAGES);
    setDriverMessages(DEFAULT_DRIVER_MESSAGES);
    localStorage.removeItem(LS_KEY);
    setPostAuthRedirect(null);
    showToast('Anda telah keluar dari akun.', 'info');
    navigate('home');
  }, [firebaseUser, navigate, showToast]);

  const openMenuDetail = useCallback(
    (item: MenuItem) => {
      setSelectedMenuItem(item);
      navigate('detail');
    },
    [navigate]
  );

  const openSearchWithQuery = useCallback(
    (q: string, category: 'all' | FoodCategory = 'all') => {
      setSearchQuery(q);
      setSelectedCategoryFilter(category);
      navigate('search');
    },
    [navigate]
  );

  // Cart operations (Cloud Firestore when firebaseUser is active, local otherwise)
  const addToCart = useCallback(
    async (item: MenuItem, qty = 1) => {
      const existing = cart.find((c) => c.menuId === item.id);
      const nextQty = Math.min(99, (existing?.quantity ?? 0) + qty);

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        const path = `users/${uid}/cart/${item.id}`;
        try {
          if (existing) {
            await updateDoc(doc(db, 'users', uid, 'cart', item.id), {
              quantity: nextQty,
              selected: true,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'users', uid, 'cart', item.id), {
              userId: uid,
              menuId: item.id,
              title: item.title.slice(0, 120),
              subtitle: item.subtitle.slice(0, 160),
              vendor: item.vendor.slice(0, 120),
              price: item.price,
              quantity: Math.min(99, Math.max(1, qty)),
              selected: true,
              category: item.category,
              imageKey: item.imageKey.slice(0, 80),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      } else {
        setCart((prev) => {
          const found = prev.find((c) => c.menuId === item.id);
          if (found) {
            return prev.map((c) =>
              c.menuId === item.id ? { ...c, quantity: nextQty, selected: true } : c
            );
          }
          return [
            ...prev,
            {
              id: item.id,
              menuId: item.id,
              title: item.title,
              subtitle: item.subtitle,
              vendor: item.vendor,
              price: item.price,
              quantity: Math.min(99, Math.max(1, qty)),
              selected: true,
              category: item.category,
              imageKey: item.imageKey,
              imageUrl: item.imageUrl,
            },
          ];
        });
      }
      showToast(`${item.title} ditambahkan ke keranjang`, 'success');
    },
    [cart, firebaseUser, showToast]
  );

  const removeFromCart = useCallback(
    async (menuId: string) => {
      if (firebaseUser) {
        const uid = firebaseUser.uid;
        try {
          await deleteDoc(doc(db, 'users', uid, 'cart', menuId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${uid}/cart/${menuId}`);
        }
      } else {
        setCart((prev) => prev.filter((c) => c.menuId !== menuId));
      }
    },
    [firebaseUser]
  );

  const updateCartQuantity = useCallback(
    async (menuId: string, delta: number) => {
      const target = cart.find((c) => c.menuId === menuId);
      if (!target) return;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        await removeFromCart(menuId);
        return;
      }
      const clamped = Math.min(99, nextQty);

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        try {
          await updateDoc(doc(db, 'users', uid, 'cart', menuId), {
            quantity: clamped,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/cart/${menuId}`);
        }
      } else {
        setCart((prev) =>
          prev.map((c) => (c.menuId === menuId ? { ...c, quantity: clamped } : c))
        );
      }
    },
    [cart, firebaseUser, removeFromCart]
  );

  const toggleCartItemSelected = useCallback(
    async (menuId: string) => {
      const target = cart.find((c) => c.menuId === menuId);
      if (!target) return;
      if (firebaseUser) {
        const uid = firebaseUser.uid;
        try {
          await updateDoc(doc(db, 'users', uid, 'cart', menuId), {
            selected: !target.selected,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/cart/${menuId}`);
        }
      } else {
        setCart((prev) =>
          prev.map((c) => (c.menuId === menuId ? { ...c, selected: !c.selected } : c))
        );
      }
    },
    [cart, firebaseUser]
  );

  const toggleSelectAllCart = useCallback(async () => {
    const allSelected = cart.length > 0 && cart.every((c) => c.selected);
    const nextState = !allSelected;

    if (firebaseUser) {
      const uid = firebaseUser.uid;
      try {
        await Promise.all(
          cart.map((c) =>
            updateDoc(doc(db, 'users', uid, 'cart', c.menuId), {
              selected: nextState,
              updatedAt: serverTimestamp(),
            })
          )
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/cart`);
      }
    } else {
      setCart((prev) => prev.map((c) => ({ ...c, selected: nextState })));
    }
  }, [cart, firebaseUser]);

  const buyNowItem = useCallback(
    async (item: MenuItem, qty = 1) => {
      await addToCart(item, qty);
      if (session.mode === 'guest') {
        setPostAuthRedirect('checkout');
        showToast('Silakan masuk terlebih dahulu untuk melanjutkan pembayaran.', 'info');
        navigate('auth_login');
        return;
      }
      navigate('checkout');
    },
    [addToCart, navigate, session.mode, showToast]
  );

  const saveAddress = useCallback(
    async (input: Omit<DeliveryAddress, 'id' | 'isDefault'>) => {
      const nextAddr: DeliveryAddress = {
        id: 'rumah',
        label: input.label.trim().slice(0, 40) || 'Rumah',
        recipientName: input.recipientName.trim().slice(0, 100) || 'Penerima pesanan',
        phone: input.phone.trim().slice(0, 24) || '0812 3456 7890',
        fullAddress: input.fullAddress.trim().slice(0, 300),
        notes: input.notes.trim().slice(0, 200),
        isDefault: true,
      };

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        const path = `users/${uid}/addresses/rumah`;
        try {
          const ref = doc(db, 'users', uid, 'addresses', 'rumah');
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, {
              label: nextAddr.label,
              recipientName: nextAddr.recipientName,
              phone: nextAddr.phone,
              fullAddress: nextAddr.fullAddress,
              notes: nextAddr.notes,
              isDefault: true,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              userId: uid,
              label: nextAddr.label,
              recipientName: nextAddr.recipientName,
              phone: nextAddr.phone,
              fullAddress: nextAddr.fullAddress,
              notes: nextAddr.notes,
              isDefault: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      } else {
        setAddress(nextAddr);
      }
      showToast('Alamat pengantaran disimpan', 'success');
    },
    [firebaseUser, showToast]
  );

  const selectedCartItems = useMemo(() => cart.filter((c) => c.selected), [cart]);
  const cartCount = useMemo(() => cart.reduce((acc, c) => acc + c.quantity, 0), [cart]);
  const cartSelectedSubtotal = useMemo(
    () => selectedCartItems.reduce((acc, c) => acc + c.price * c.quantity, 0),
    [selectedCartItems]
  );

  const proceedToCheckout = useCallback(() => {
    if (selectedCartItems.length === 0) {
      showToast('Pilih minimal 1 menu di keranjang terlebih dahulu.', 'error');
      return;
    }
    if (session.mode === 'guest') {
      setPostAuthRedirect('checkout');
      showToast('Silakan masuk terlebih dahulu untuk melanjutkan checkout.', 'info');
      navigate('auth_login');
      return;
    }
    navigate('checkout');
  }, [navigate, selectedCartItems.length, session.mode, showToast]);

  const placeOrder = useCallback(async () => {
    if (selectedCartItems.length === 0) {
      showToast('Pilih minimal 1 menu di keranjang terlebih dahulu.', 'error');
      navigate('cart');
      return;
    }

    const orderId = `ord_${Date.now()}`;
    const orderCode = `UMKM-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotal = cartSelectedSubtotal;
    const totalAmount = subtotal + DELIVERY_FEE + SERVICE_FEE;
    const items = selectedCartItems.slice(0, 25).map((c) => ({
      menuId: c.menuId,
      title: c.title.slice(0, 120),
      subtitle: c.subtitle.slice(0, 160),
      vendor: c.vendor.slice(0, 120),
      price: c.price,
      quantity: c.quantity,
      imageKey: c.imageKey.slice(0, 80),
    }));

    const vaNumber = '126 0851 6363 7320';

    if (firebaseUser) {
      const uid = firebaseUser.uid;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          userId: uid,
          orderCode,
          status: 'pending_payment',
          paymentMethod,
          bankName: selectedBank.slice(0, 60),
          virtualAccount: vaNumber,
          recipientName: address.recipientName.slice(0, 100),
          phone: address.phone.slice(0, 24),
          deliveryAddress: address.fullAddress.slice(0, 300),
          driverNotes: address.notes.slice(0, 200),
          items,
          subtotal,
          deliveryFee: DELIVERY_FEE,
          serviceFee: SERVICE_FEE,
          totalAmount,
          driverName: 'Eveline',
          driverVehicle: 'VESPA PRIMAVERA',
          driverPlate: 'B 6226 KZ',
          etaMinutes: 15,
          hasReview: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // Remove checked-out items from Firestore cart
        await Promise.all(
          selectedCartItems.map((c) => deleteDoc(doc(db, 'users', uid, 'cart', c.menuId)))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
      }
    } else {
      const newOrder: OrderRecord = {
        id: orderId,
        orderCode,
        status: 'pending_payment',
        paymentMethod,
        bankName: selectedBank,
        virtualAccount: vaNumber,
        recipientName: address.recipientName,
        phone: address.phone,
        deliveryAddress: address.fullAddress,
        driverNotes: address.notes,
        items,
        subtotal,
        deliveryFee: DELIVERY_FEE,
        serviceFee: SERVICE_FEE,
        totalAmount,
        driverName: 'Eveline',
        driverVehicle: 'VESPA PRIMAVERA',
        driverPlate: 'B 6226 KZ',
        etaMinutes: 15,
        hasReview: false,
        createdAtMs: Date.now(),
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart((prev) => prev.filter((c) => !c.selected));
    }

    setActiveOrderId(orderId);
    navigate(paymentMethod === 'qris' ? 'payment_qris' : 'payment_va');
  }, [
    address,
    cartSelectedSubtotal,
    firebaseUser,
    navigate,
    paymentMethod,
    selectedBank,
    selectedCartItems,
    showToast,
  ]);

  const confirmOrderPayment = useCallback(
    async (orderId: string) => {
      if (firebaseUser) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: 'paid',
            paidAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'paid' } : o))
        );
      }
      setActiveOrderId(orderId);
      navigate('payment_success');
    },
    [firebaseUser, navigate]
  );

  const expireOrderPayment = useCallback(
    async (orderId: string) => {
      if (firebaseUser) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: 'expired',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'expired' } : o))
        );
      }
      setActiveOrderId(orderId);
      navigate('payment_expired');
    },
    [firebaseUser, navigate]
  );

  const regeneratePaymentCode = useCallback(
    async (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      const method = target?.paymentMethod ?? paymentMethod;
      if (firebaseUser) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: 'pending_payment',
            paymentMethod: method,
            bankName: selectedBank.slice(0, 60),
            virtualAccount: '126 0851 6363 7320',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: 'pending_payment' } : o))
        );
      }
      setActiveOrderId(orderId);
      showToast('Kode pembayaran baru berhasil dibuat', 'success');
      navigate(method === 'qris' ? 'payment_qris' : 'payment_va');
    },
    [firebaseUser, navigate, orders, paymentMethod, selectedBank, showToast]
  );

  const advanceOrderStatus = useCallback(
    async (orderId: string, nextStatus: OrderStatus) => {
      if (firebaseUser) {
        try {
          const payload: Record<string, unknown> = {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          };
          if (nextStatus === 'delivering') {
            payload.etaMinutes = 3;
          }
          if (nextStatus === 'completed') {
            payload.completedAt = serverTimestamp();
            payload.etaMinutes = 0;
          }
          await updateDoc(doc(db, 'orders', orderId), payload);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: nextStatus,
                  etaMinutes: nextStatus === 'delivering' ? 3 : nextStatus === 'completed' ? 0 : o.etaMinutes,
                  completedAtText:
                    nextStatus === 'completed'
                      ? new Date().toLocaleString('id-ID', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }) + ' WIB'
                      : o.completedAtText,
                }
              : o
          )
        );
      }

      setActiveOrderId(orderId);
      if (nextStatus === 'preparing') navigate('order_preparing');
      else if (nextStatus === 'delivering') navigate('order_delivering');
      else if (nextStatus === 'completed') navigate('order_completed');
    },
    [firebaseUser, navigate]
  );

  const reorderItems = useCallback(
    async (order: OrderRecord) => {
      for (const line of order.items) {
        const found = MENU_CATALOG.find((m) => m.id === line.menuId);
        if (found) {
          await addToCart(found, line.quantity);
        }
      }
      navigate('cart');
    },
    [addToCart, navigate]
  );

  const deleteCompletedOrder = useCallback(
    async (orderId: string) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status !== 'completed') {
        showToast('Hanya pesanan yang sudah selesai yang dapat dihapus', 'error');
        return;
      }

      if (firebaseUser) {
        try {
          await deleteDoc(doc(db, 'orders', orderId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
        }
      } else {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      }

      setActiveOrderId((prev) => (prev === orderId ? null : prev));
      showToast('Pesanan selesai dihapus dari riwayat', 'success');
    },
    [firebaseUser, orders, showToast]
  );

  const submitReview = useCallback(
    async (orderId: string, rating: number, comment: string) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      const menuTitle = targetOrder?.items[0]?.title ?? 'Pesanan UMKM FOOD';
      const ratingLabel = RATING_LABELS[rating] || 'Baik';
      const reviewId = `rev_${Date.now()}`;

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        try {
          await setDoc(doc(db, 'reviews', reviewId), {
            userId: uid,
            userName: session.name.slice(0, 100),
            orderId,
            menuTitle: menuTitle.slice(0, 120),
            rating,
            ratingLabel,
            comment: comment.trim().slice(0, 500),
            createdAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'orders', orderId), {
            hasReview: true,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
        }
      } else {
        setReviews((prev) => [
          {
            id: reviewId,
            orderId,
            menuTitle,
            rating,
            ratingLabel,
            comment: comment.trim(),
            createdAtMs: Date.now(),
          },
          ...prev,
        ]);
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, hasReview: true } : o))
        );
      }
      navigate('review_success');
    },
    [firebaseUser, navigate, orders, session.name]
  );

  const sendChatMessage = useCallback(
    async (channel: 'cs' | 'driver', text: string) => {
      const cleanText = text.trim().slice(0, 500);
      if (!cleanText) return;

      const replyText =
        channel === 'cs'
          ? cleanText.toLowerCase().includes('bayar') || cleanText.toLowerCase().includes('qris')
            ? 'Tim kami sudah mencatat kendala pembayaran Anda. Silakan tekan "Cek status pembayaran" atau buat kode QRIS/VA baru dari halaman pesanan.'
            : cleanText.toLowerCase().includes('sampai') || cleanText.toLowerCase().includes('driver')
            ? 'Pesanan Anda sedang dipantau oleh tim Bekasi kami. Anda juga dapat langsung memantau posisi pengantaran di halaman "Lihat status pesanan".'
            : 'Terima kasih telah menghubungi Tim Bantuan UMKM FOOD! Permintaan Anda segera kami tindak lanjuti.'
          : cleanText.toLowerCase().includes('gerbang') || cleanText.toLowerCase().includes('pagar')
          ? 'Siap Kak! Saya titipkan / kabari begitu tiba di depan gerbang ya.'
          : 'Baik Kak, catatan sudah saya terima. Perkiraan tiba sekitar 3 menit lagi di titik tujuan.';

      const userMsgId = `msg_u_${Date.now()}`;
      const replyMsgId = `msg_a_${Date.now() + 1}`;

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        const basePath = `users/${uid}/chats/${channel}/messages`;
        try {
          await setDoc(doc(db, basePath, userMsgId), {
            userId: uid,
            channel,
            sender: 'user',
            text: cleanText,
            createdAt: serverTimestamp(),
          });
          window.setTimeout(async () => {
            try {
              await setDoc(doc(db, basePath, replyMsgId), {
                userId: uid,
                channel,
                sender: 'agent',
                text: replyText,
                createdAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, `${basePath}/${replyMsgId}`);
            }
          }, 550);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `${basePath}/${userMsgId}`);
        }
      } else {
        const userMsg: ChatMessage = {
          id: userMsgId,
          channel,
          sender: 'user',
          text: cleanText,
          createdAtMs: Date.now(),
        };
        const setter = channel === 'cs' ? setCsMessages : setDriverMessages;
        setter((prev) => [...prev, userMsg]);
        window.setTimeout(() => {
          setter((prev) => [
            ...prev,
            {
              id: replyMsgId,
              channel,
              sender: 'agent',
              text: replyText,
              createdAtMs: Date.now(),
            },
          ]);
        }, 550);
      }
    },
    [firebaseUser]
  );

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? orders[0] ?? null,
    [orders, activeOrderId]
  );

  const value: AppContextValue = {
    view,
    navigate,
    session,
    authReady,
    isCloudSynced: Boolean(firebaseUser),
    loginWithGoogle,
    loginPrototype,
    registerPrototype,
    completeOtpVerification,
    logout,
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedPopularTag,
    setSelectedPopularTag,
    sortMode,
    setSortMode,
    selectedMenuItem,
    openMenuDetail,
    openSearchWithQuery,
    cart,
    cartCount,
    selectedCartItems,
    cartSelectedSubtotal,
    addToCart,
    updateCartQuantity,
    toggleCartItemSelected,
    toggleSelectAllCart,
    removeFromCart,
    buyNowItem,
    proceedToCheckout,
    consumePostAuthRedirect,
    address,
    saveAddress,
    paymentMethod,
    setPaymentMethod,
    selectedBank,
    setSelectedBank,
    orders,
    activeOrder,
    setActiveOrderId,
    placeOrder,
    confirmOrderPayment,
    expireOrderPayment,
    regeneratePaymentCode,
    advanceOrderStatus,
    reorderItems,
    deleteCompletedOrder,
    reviews,
    submitReview,
    csMessages,
    driverMessages,
    sendChatMessage,
    toast,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
