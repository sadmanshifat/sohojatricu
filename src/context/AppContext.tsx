import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import type {
  ActiveTab,
  AppNotification,
  CampusLocation,
  ChatMessage,
  ChatThread,
  EstimatedRateConfig,
  OfficialFareEntry,
  RideHistoryItem,
  RideItem,
  RidePostType,
  UserProfile,
  UserRole,
  VehicleType,
  VerificationStatus,
  VerificationSubmission,
} from '../types';
import { INITIAL_CAMPUS_LOCATIONS } from '../data/locations';
import { INITIAL_OFFICIAL_FARES } from '../data/officialFares';
import { DEFAULT_ESTIMATED_RATES, calculateRouteFare } from '../utils/fareCalculator';
import {
  INITIAL_HISTORY,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RIDES,
  INITIAL_THREADS,
  INITIAL_USER,
  INITIAL_VERIFICATIONS,
} from '../data/seedData';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase/config';
import { formatBnTime } from '../utils/bengali';

const STORAGE_PREFIX = 'sohojatari_cu_v1_';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export interface RoutePreviewSelection {
  fromId: string;
  toId: string;
  fromIsCustom: boolean;
  fromCustomName: string;
  fromRefId: string;
  toIsCustom: boolean;
  toCustomName: string;
  toRefId: string;
}

export interface CreateRideInput {
  postType: RidePostType;
  fromId: string;
  fromName: string;
  fromIsCustom?: boolean;
  fromRefId?: string;
  toId: string;
  toName: string;
  toIsCustom?: boolean;
  toRefId?: string;
  vehicle: VehicleType;
  departureTime: string;
  availableSeats: number;
  note?: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextValue {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  user: UserProfile | null;
  locations: CampusLocation[];
  officialFares: OfficialFareEntry[];
  rateConfig: EstimatedRateConfig;
  rides: RideItem[];
  threads: ChatThread[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  rideHistory: RideHistoryItem[];
  verifications: VerificationSubmission[];
  routePreview: RoutePreviewSelection;
  setRoutePreview: (next: RoutePreviewSelection) => void;
  toast: ToastMessage | null;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;
  isFirebaseConfigured: boolean;

  // Actions
  requestJoinRide: (rideId: string) => Promise<{ ok: boolean; message: string }>;
  createRidePost: (input: CreateRideInput) => void;
  deleteRidePost: (rideId: string) => void;
  sendChatMessage: (threadId: string, text: string, isAnonymous: boolean) => void;
  markThreadRead: (threadId: string) => void;
  markAllNotificationsRead: () => void;
  submitVerification: (data: {
    fullName: string;
    studentId: string;
    department: string;
    session: string;
    phone?: string;
  }) => void;

  // Auth actions
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;

  // Admin actions
  updateVerificationStatus: (submissionId: string, status: VerificationStatus) => void;
  upsertLocation: (loc: CampusLocation) => void;
  deleteLocation: (id: string) => void;
  upsertOfficialFare: (entry: OfficialFareEntry) => void;
  deleteOfficialFare: (id: string) => void;
  updateRateConfig: (config: EstimatedRateConfig) => void;
  resetAllDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTabState] = useState<ActiveTab>('home');
  const [user, setUser] = useState<UserProfile | null>(() =>
    loadFromStorage<UserProfile | null>('user', INITIAL_USER),
  );
  const [locations, setLocations] = useState<CampusLocation[]>(() =>
    loadFromStorage<CampusLocation[]>('locations', INITIAL_CAMPUS_LOCATIONS),
  );
  const [officialFares, setOfficialFares] = useState<OfficialFareEntry[]>(() =>
    loadFromStorage<OfficialFareEntry[]>('officialFares', INITIAL_OFFICIAL_FARES),
  );
  const [rateConfig, setRateConfig] = useState<EstimatedRateConfig>(() =>
    loadFromStorage<EstimatedRateConfig>('rateConfig', DEFAULT_ESTIMATED_RATES),
  );
  const [rides, setRides] = useState<RideItem[]>(() =>
    loadFromStorage<RideItem[]>('rides', INITIAL_RIDES),
  );
  const [threads, setThreads] = useState<ChatThread[]>(() =>
    loadFromStorage<ChatThread[]>('threads', INITIAL_THREADS),
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage<ChatMessage[]>('messages', INITIAL_MESSAGES),
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage<AppNotification[]>('notifications', INITIAL_NOTIFICATIONS),
  );
  const [rideHistory, setRideHistory] = useState<RideHistoryItem[]>(() =>
    loadFromStorage<RideHistoryItem[]>('history', INITIAL_HISTORY),
  );
  const [verifications, setVerifications] = useState<VerificationSubmission[]>(() =>
    loadFromStorage<VerificationSubmission[]>('verifications', INITIAL_VERIFICATIONS),
  );
  const [routePreview, setRoutePreview] = useState<RoutePreviewSelection>({
    fromId: 'zero_point',
    toId: 'biology_faculty',
    fromIsCustom: false,
    fromCustomName: '',
    fromRefId: 'zero_point',
    toIsCustom: false,
    toCustomName: '',
    toRefId: 'zero_point',
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => { saveToStorage('user', user); }, [user]);
  useEffect(() => { saveToStorage('locations', locations); }, [locations]);
  useEffect(() => { saveToStorage('officialFares', officialFares); }, [officialFares]);
  useEffect(() => { saveToStorage('rateConfig', rateConfig); }, [rateConfig]);
  useEffect(() => { saveToStorage('rides', rides); }, [rides]);
  useEffect(() => { saveToStorage('threads', threads); }, [threads]);
  useEffect(() => { saveToStorage('messages', messages); }, [messages]);
  useEffect(() => { saveToStorage('notifications', notifications); }, [notifications]);
  useEffect(() => { saveToStorage('history', rideHistory); }, [rideHistory]);
  useEffect(() => { saveToStorage('verifications', verifications); }, [verifications]);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = `t_${Date.now()}`;
    setToast({ id, text, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  const dismissToast = () => setToast(null);

  const setActiveTab = (tab: ActiveTab) => {
    if (tab === 'admin' && user?.role !== 'admin') {
      showToast('এই পাতাটি শুধুমাত্র অ্যাডমিন ব্যবহারকারীদের জন্য।', 'error');
      return;
    }
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const requestJoinRide = async (rideId: string): Promise<{ ok: boolean; message: string }> => {
    if (!user) {
      setActiveTabState('profile');
      showToast('রাইডে যোগ দিতে অনুগ্রহ করে প্রথমে লগইন করুন।', 'info');
      return { ok: false, message: 'লগইন প্রয়োজন' };
    }

    await new Promise((resolve) => window.setTimeout(resolve, 480));

    const target = rides.find((r) => r.id === rideId);
    if (!target) {
      return { ok: false, message: 'রাইডটি পাওয়া যায়নি।' };
    }
    if (target.ownerId === user.id) {
      return { ok: false, message: 'এটি আপনার নিজের পোস্ট করা রাইড।' };
    }
    if (target.pendingRequestIds.includes(user.id) || target.participantIds.includes(user.id)) {
      return { ok: false, message: 'আপনি ইতিমধ্যেই এই রাইডে অনুরোধ পাঠিয়েছেন।' };
    }

    setRides((prev) =>
      prev.map((r) =>
        r.id === rideId
          ? { ...r, pendingRequestIds: [...r.pendingRequestIds, user.id] }
          : r,
      ),
    );

    // Ensure a pre-confirmation chat thread exists so the user can chat anonymously if needed
    const existingThread = threads.find((t) => t.rideId === rideId);
    if (!existingThread) {
      const newThreadId = `thread_${rideId}`;
      const newThread: ChatThread = {
        id: newThreadId,
        rideId,
        routeLabel: `${target.fromName} → ${target.toName}`,
        vehicle: target.vehicle,
        departureLabel: target.departureLabel,
        partnerName: target.ownerName,
        partnerDept: target.ownerDept,
        confirmed: false,
        anonymousAllowed: true,
        lastMessageAt: new Date().toISOString(),
        unreadCount: 0,
        participantIds: [user.id, target.ownerId],
      };
      setThreads((prev) => [newThread, ...prev]);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_${Date.now()}`,
          threadId: newThreadId,
          senderId: user.id,
          senderName: user.fullName,
          isAnonymous: false,
          text: `${target.fromName} থেকে ${target.toName} রাইডটিতে যোগ দেওয়ার অনুরোধ পাঠানো হয়েছে।`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: 'রাইড অনুরোধ পাঠানো হয়েছে',
        body: `${target.fromName} → ${target.toName} রাইডে ${target.ownerName}-কে আপনার অনুরোধ পাঠানো হয়েছে।`,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);

    showToast('রাইড অনুরোধ সফলভাবে পাঠানো হয়েছে!', 'success');
    return { ok: true, message: 'অনুরোধ পাঠানো হয়েছে' };
  };

  const createRidePost = (input: CreateRideInput) => {
    if (!user) {
      showToast('পোস্ট করতে অনুগ্রহ করে লগইন করুন।', 'error');
      return;
    }

    const fromLoc = input.fromIsCustom ? null : locations.find((l) => l.id === input.fromId) ?? null;
    const toLoc = input.toIsCustom ? null : locations.find((l) => l.id === input.toId) ?? null;
    const fromRefLoc = input.fromRefId ? locations.find((l) => l.id === input.fromRefId) ?? null : null;
    const toRefLoc = input.toRefId ? locations.find((l) => l.id === input.toRefId) ?? null : null;

    const totalPassengers = Math.min(5, Math.max(2, input.availableSeats + 1));
    const fare = calculateRouteFare({
      fromLocation: fromLoc,
      toLocation: toLoc,
      fromCustomName: input.fromIsCustom ? input.fromName : undefined,
      toCustomName: input.toIsCustom ? input.toName : undefined,
      fromReferenceLocation: fromRefLoc,
      toReferenceLocation: toRefLoc,
      vehicle: input.vehicle,
      passengerCount: totalPassengers,
      officialFares,
      rateConfig,
    });

    const newRide: RideItem = {
      id: `ride_${Date.now()}`,
      ownerId: user.id,
      ownerName: user.fullName,
      ownerDept: user.department,
      ownerSession: user.session,
      ownerVerified: user.verificationStatus === 'verified',
      ownerRating: user.rating,
      postType: input.postType,
      fromId: input.fromIsCustom ? `custom_${Date.now()}_from` : input.fromId,
      fromName: input.fromName,
      fromIsCustom: input.fromIsCustom,
      fromRefId: input.fromRefId,
      toId: input.toIsCustom ? `custom_${Date.now()}_to` : input.toId,
      toName: input.toName,
      toIsCustom: input.toIsCustom,
      toRefId: input.toRefId,
      vehicle: input.vehicle,
      departureTime: input.departureTime,
      departureLabel: formatBnTime(input.departureTime),
      totalSeats: totalPassengers,
      availableSeats: input.availableSeats,
      note: input.note?.trim() || undefined,
      baseFare: fare.baseFare,
      totalFare: fare.totalFare,
      perPersonFare: fare.perPersonFare,
      isOfficialFare: fare.isOfficial,
      status: 'open',
      createdAt: new Date().toISOString(),
      participantIds: [user.id],
      pendingRequestIds: [],
    };

    setRides((prev) => [newRide, ...prev]);
    showToast('নতুন রাইড পোস্ট সফলভাবে প্রকাশিত হয়েছে!', 'success');
  };

  const deleteRidePost = (rideId: string) => {
    const ride = rides.find((r) => r.id === rideId);
    if (!ride || !user) return;
    if (ride.ownerId !== user.id) {
      showToast('আপনি শুধুমাত্র নিজের পোস্ট মুছে ফেলতে পারবেন।', 'error');
      return;
    }
    setRides((prev) => prev.filter((r) => r.id !== rideId));
    showToast('আপনার রাইড পোস্টটি মুছে ফেলা হয়েছে।', 'info');
  };

  const sendChatMessage = (threadId: string, text: string, isAnonymous: boolean) => {
    if (!user || !text.trim()) return;
    const thread = threads.find((t) => t.id === threadId);
    const useAnon = Boolean(isAnonymous && thread && !thread.confirmed);
    const now = new Date().toISOString();
    const msg: ChatMessage = {
      id: `msg_${Date.now()}`,
      threadId,
      senderId: user.id,
      senderName: useAnon ? 'বেনামী সহযাত্রী' : user.fullName,
      isAnonymous: useAnon,
      text: text.trim(),
      timestamp: now,
    };
    setMessages((prev) => [...prev, msg]);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, lastMessageAt: now, unreadCount: 0 } : t)),
    );
  };

  const markThreadRead = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const submitVerification = (data: {
    fullName: string;
    studentId: string;
    department: string;
    session: string;
    phone?: string;
  }) => {
    if (!user) return;
    const initials = data.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0] ?? '')
      .join('');

    setUser({
      ...user,
      fullName: data.fullName.trim(),
      studentId: data.studentId.trim(),
      department: data.department.trim(),
      session: data.session.trim(),
      phone: data.phone?.trim() || undefined,
      avatarInitials: initials || user.avatarInitials,
      verificationStatus: 'pending',
    });

    setVerifications((prev) => {
      const existing = prev.find((v) => v.userId === user.id);
      const updatedRecord: VerificationSubmission = {
        id: existing?.id ?? `ver_${Date.now()}`,
        userId: user.id,
        fullName: data.fullName.trim(),
        studentId: data.studentId.trim(),
        department: data.department.trim(),
        session: data.session.trim(),
        phone: data.phone?.trim() || undefined,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      };
      if (existing) {
        return prev.map((v) => (v.userId === user.id ? updatedRecord : v));
      }
      return [updatedRecord, ...prev];
    });

    showToast('যাচাইকরণের আবেদন জমা হয়েছে (অবস্থা: অপেক্ষমাণ)।', 'success');
  };

  const loginWithEmail = async (email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const displayName = cred.user.displayName || email.split('@')[0];
      setUser({
        ...INITIAL_USER,
        id: cred.user.uid,
        fullName: displayName,
        email: cred.user.email || email,
        avatarInitials: displayName.slice(0, 2),
        verificationStatus: 'unverified',
        completedRides: 0,
        totalSavingsBdt: 0,
      });
      showToast('Firebase অ্যাকাউন্টে লগইন সফল হয়েছে!', 'success');
      return;
    }

    const namePart = email.split('@')[0] || 'শিক্ষার্থী';
    setUser({
      ...INITIAL_USER,
      email,
      fullName: email === INITIAL_USER.email ? INITIAL_USER.fullName : namePart,
    });
    showToast('সফলভাবে লগইন হয়েছে (লোকাল মোড)।', 'success');
  };

  const signupWithEmail = async (name: string, email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      setUser({
        id: cred.user.uid,
        fullName: name.trim() || 'নতুন শিক্ষার্থী',
        email: cred.user.email || email,
        studentId: '',
        department: '',
        session: '',
        avatarInitials: (name.trim() || 'শ').slice(0, 2),
        role: 'student',
        verificationStatus: 'unverified',
        rating: 5.0,
        completedRides: 0,
        totalSavingsBdt: 0,
        joinedAt: new Date().toLocaleDateString('bn-BD'),
      });
      showToast('নতুন অ্যাকাউন্ট তৈরি হয়েছে!', 'success');
      return;
    }

    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0] ?? '')
      .join('');
    setUser({
      id: `user_${Date.now()}`,
      fullName: name.trim() || 'নতুন শিক্ষার্থী',
      email: email.trim(),
      studentId: '',
      department: '',
      session: '',
      avatarInitials: initials || 'নশ',
      role: 'student',
      verificationStatus: 'unverified',
      rating: 5.0,
      completedRides: 0,
      totalSavingsBdt: 0,
      joinedAt: 'আজ',
    });
    showToast('অ্যাকাউন্ট তৈরি হয়েছে। এখন শিক্ষার্থী যাচাই ফর্ম পূরণ করুন।', 'success');
  };

  const loginWithGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      const cred = await signInWithPopup(auth, googleProvider);
      const displayName = cred.user.displayName || 'শিক্ষার্থী';
      setUser({
        id: cred.user.uid,
        fullName: displayName,
        email: cred.user.email || '',
        studentId: '',
        department: '',
        session: '',
        avatarInitials: displayName.slice(0, 2),
        role: 'student',
        verificationStatus: 'unverified',
        rating: 5.0,
        completedRides: 0,
        totalSavingsBdt: 0,
        joinedAt: new Date().toLocaleDateString('bn-BD'),
      });
      showToast('Google অ্যাকাউন্ট দিয়ে লগইন সফল হয়েছে!', 'success');
      return;
    }

    setUser(INITIAL_USER);
    showToast('ডেমো Google সাইন-ইন সম্পন্ন হয়েছে (Firebase কী যোগ করলে লাইভ কাজ করবে)।', 'info');
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    if (activeTab === 'admin') setActiveTabState('profile');
    showToast('আপনি সফলভাবে লগআউট করেছেন।', 'info');
  };

  const switchDemoRole = (role: UserRole) => {
    if (!user) return;
    setUser({ ...user, role });
    if (role === 'student' && activeTab === 'admin') {
      setActiveTabState('profile');
    }
    showToast(
      role === 'admin'
        ? 'অ্যাডমিন ভূমিকা সক্রিয় করা হয়েছে। এখন অ্যাডমিন প্যানেল দেখতে পারবেন।'
        : 'সাধারণ শিক্ষার্থী ভূমিকায় ফিরে যাওয়া হয়েছে।',
      'info',
    );
  };

  const updateVerificationStatus = (submissionId: string, status: VerificationStatus) => {
    const target = verifications.find((v) => v.id === submissionId);
    setVerifications((prev) =>
      prev.map((v) => (v.id === submissionId ? { ...v, status } : v)),
    );
    if (target && user && target.userId === user.id) {
      setUser({ ...user, verificationStatus: status });
    }
    showToast('শিক্ষার্থী যাচাইকরণ অবস্থা হালনাগাদ করা হয়েছে।', 'success');
  };

  const upsertLocation = (loc: CampusLocation) => {
    setLocations((prev) => {
      const exists = prev.some((l) => l.id === loc.id);
      if (exists) {
        return prev.map((l) => (l.id === loc.id ? loc : l));
      }
      return [...prev, loc];
    });
    showToast(`"${loc.name}" অবস্থান সংরক্ষিত হয়েছে।`, 'success');
  };

  const deleteLocation = (id: string) => {
    setLocations((prev) => prev.filter((l) => l.id !== id));
    showToast('অবস্থানটি তালিকা থেকে মুছে ফেলা হয়েছে।', 'info');
  };

  const upsertOfficialFare = (entry: OfficialFareEntry) => {
    setOfficialFares((prev) => {
      const exists = prev.some((e) => e.id === entry.id);
      if (exists) {
        return prev.map((e) => (e.id === entry.id ? entry : e));
      }
      return [entry, ...prev];
    });
    showToast(`অফিসিয়াল ভাড়া (${entry.fromName} → ${entry.toName}) সংরক্ষিত হয়েছে।`, 'success');
  };

  const deleteOfficialFare = (id: string) => {
    setOfficialFares((prev) => prev.filter((e) => e.id !== id));
    showToast('ভাড়ার রেকর্ডটি মুছে ফেলা হয়েছে।', 'info');
  };

  const updateRateConfig = (config: EstimatedRateConfig) => {
    setRateConfig(config);
    showToast('আনুমানিক ভাড়ার হার হালনাগাদ হয়েছে।', 'success');
  };

  const resetAllDemoData = () => {
    setUser(INITIAL_USER);
    setLocations(INITIAL_CAMPUS_LOCATIONS);
    setOfficialFares(INITIAL_OFFICIAL_FARES);
    setRateConfig(DEFAULT_ESTIMATED_RATES);
    setRides(INITIAL_RIDES);
    setThreads(INITIAL_THREADS);
    setMessages(INITIAL_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setRideHistory(INITIAL_HISTORY);
    setVerifications(INITIAL_VERIFICATIONS);
    showToast('সব ডেমো ডেটা পুনরায় রিসেট করা হয়েছে।', 'info');
  };

  const value = useMemo<AppContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      user,
      locations,
      officialFares,
      rateConfig,
      rides,
      threads,
      messages,
      notifications,
      rideHistory,
      verifications,
      routePreview,
      setRoutePreview,
      toast,
      showToast,
      dismissToast,
      isFirebaseConfigured,
      requestJoinRide,
      createRidePost,
      deleteRidePost,
      sendChatMessage,
      markThreadRead,
      markAllNotificationsRead,
      submitVerification,
      loginWithEmail,
      signupWithEmail,
      loginWithGoogle,
      logout,
      switchDemoRole,
      updateVerificationStatus,
      upsertLocation,
      deleteLocation,
      upsertOfficialFare,
      deleteOfficialFare,
      updateRateConfig,
      resetAllDemoData,
    }),
    [
      activeTab,
      user,
      locations,
      officialFares,
      rateConfig,
      rides,
      threads,
      messages,
      notifications,
      rideHistory,
      verifications,
      routePreview,
      toast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
