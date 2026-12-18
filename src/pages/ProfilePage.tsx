import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LogOut,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Star,
  Wallet,
  Car,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatBdt,
  formatPerPersonBdt,
  getVehicleLabel,
  toBnDigits,
} from '../utils/bengali';
import { PWAInstallButton } from '../components/PWAInstallButton';

export function ProfilePage() {
  const {
    user,
    rideHistory,
    isFirebaseConfigured,
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    logout,
    submitVerification,
    switchDemoRole,
    setActiveTab,
    showToast,
  } = useApp();

  // Auth form state (shown when logged out)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Student Verification form state
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [studentId, setStudentId] = useState(user?.studentId ?? '');
  const [department, setDepartment] = useState(user?.department ?? '');
  const [session, setSession] = useState(user?.session ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) return;
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await loginWithEmail(authEmail.trim(), authPassword);
      } else {
        await signupWithEmail(authName.trim(), authEmail.trim(), authPassword);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'লগইন ব্যর্থ হয়েছে।', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !studentId.trim() || !department.trim() || !session.trim()) {
      showToast('অনুগ্রহ করে সব প্রয়োজনীয় তথ্য পূরণ করুন।', 'error');
      return;
    }
    submitVerification({
      fullName,
      studentId,
      department,
      session,
      phone,
    });
  };

  // Logged-Out Login / Sign-Up View
  if (!user) {
    return (
      <div className="py-8 pb-12 max-w-md mx-auto space-y-5">
        <div className="text-center">
          <p className="text-xs font-medium text-[#087F5B]">সহযাত্রী · চট্টগ্রাম বিশ্ববিদ্যালয়</p>
          <h1 className="mt-1 text-2xl font-bold text-[#17231E]">
            {authMode === 'login' ? 'অ্যাকাউন্টে প্রবেশ করুন' : 'নতুন অ্যাকাউন্ট খুলুন'}
          </h1>
          <p className="mt-1.5 text-sm text-[#718078]">
            {isFirebaseConfigured
              ? 'Firebase Authentication সংযুক্ত আছে।'
              : 'বর্তমানে লোকাল ডেমো মোড চালু আছে — Firebase কী যোগ করলে লাইভ অথ চালু হবে।'}
          </p>
        </div>

        <div className="glass-surface rounded-3xl p-6 space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#E8F5EF]/80 border border-[#E1EBE5]">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
                authMode === 'login' ? 'bg-white text-[#075B45] shadow-xs' : 'text-[#718078]'
              }`}
            >
              লগইন
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
                authMode === 'signup' ? 'bg-white text-[#075B45] shadow-xs' : 'text-[#718078]'
              }`}
            >
              সাইন আপ
            </button>
          </div>

          <button
            type="button"
            onClick={() => void loginWithGoogle()}
            className="w-full min-h-[46px] rounded-xl border border-[#E1EBE5] bg-white text-sm font-medium text-[#17231E] hover:bg-[#F8FBF9] transition-colors cursor-pointer"
          >
            Google দিয়ে চালিয়ে যান
          </button>

          <div className="flex items-center gap-3 text-xs text-[#718078]">
            <span className="h-px flex-1 bg-[#E1EBE5]" />
            <span>অথবা ইমেইল দিয়ে</span>
            <span className="h-px flex-1 bg-[#E1EBE5]" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#718078] mb-1">
                  পূর্ণ নাম
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="আপনার নাম লিখুন"
                  className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm focus:border-[#087F5B] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">
                ইমেইল ঠিকানা
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="example@cu.ac.bd"
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">
                পাসওয়ার্ড
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[48px] rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] disabled:opacity-60 cursor-pointer"
            >
              {authLoading
                ? 'অপেক্ষা করুন...'
                : authMode === 'login'
                  ? 'লগইন করুন'
                  : 'অ্যাকাউন্ট তৈরি করুন'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const statusMeta =
    user.verificationStatus === 'verified'
      ? {
          label: 'যাচাইকৃত শিক্ষার্থী',
          color: 'text-[#075B45]',
          Icon: ShieldCheck,
        }
      : user.verificationStatus === 'pending'
        ? {
            label: 'যাচাই অপেক্ষমাণ',
            color: 'text-[#8A5A00]',
            Icon: Clock,
          }
        : {
            label: 'অযাচাইকৃত',
            color: 'text-[#718078]',
            Icon: ShieldAlert,
          };

  const StatusIcon = statusMeta.Icon;

  return (
    <div className="space-y-6 pb-8 pt-2">
      {/* Header Card */}
      <section className="glass-surface rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-16 w-16 rounded-2xl bg-[#087F5B] text-white text-xl font-bold flex items-center justify-center shrink-0">
            {user.avatarInitials}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#17231E] truncate">
              {user.fullName}
            </h1>
            <p className="text-xs text-[#718078] mt-0.5 truncate">
              {user.department || 'বিভাগ যুক্ত করা হয়নি'}
              {user.session ? ` · সেশন ${user.session}` : ''}
              {user.studentId ? ` · আইডি ${toBnDigits(user.studentId)}` : ''}
            </p>
            <p className={`mt-1 text-xs font-semibold inline-flex items-center gap-1 ${statusMeta.color}`}>
              <StatusIcon className="h-4 w-4 shrink-0" />
              <span>{statusMeta.label}</span>
              {user.role === 'admin' && (
                <>
                  <span aria-hidden="true" className="text-[#718078] mx-1">·</span>
                  <span className="text-[#087F5B]">অ্যাডমিন ভূমিকা</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <PWAInstallButton compact />

          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="min-h-[42px] px-4 rounded-xl bg-[#17231E] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#17231E]/90 cursor-pointer whitespace-nowrap"
            >
              <Shield className="h-4 w-4" />
              <span>অ্যাডমিন প্যানেল</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void logout()}
            className="min-h-[42px] px-4 rounded-xl border border-[#E1EBE5] bg-white text-xs font-medium text-[#17231E] inline-flex items-center gap-1.5 hover:bg-[#F8FBF9] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" />
            <span>লগআউট</span>
          </button>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-[#E8F5EF] text-[#075B45] flex items-center justify-center shrink-0">
            <Star className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-[#718078]">গড় রেটিং</p>
            <p className="text-2xl font-bold text-[#17231E] tabular-nums">
              {toBnDigits(user.rating.toFixed(1))}
            </p>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-[#E8F5EF] text-[#075B45] flex items-center justify-center shrink-0">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-[#718078]">সম্পন্ন রাইড</p>
            <p className="text-2xl font-bold text-[#17231E] tabular-nums">
              {toBnDigits(user.completedRides)}টি
            </p>
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-[#E8F5EF] text-[#075B45] flex items-center justify-center shrink-0">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-[#718078]">মোট সাশ্রয়</p>
            <p className="text-2xl font-bold text-[#075B45] tabular-nums">
              {formatBdt(user.totalSavingsBdt)}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Student Verification Form */}
        <section className="lg:col-span-7 glass-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E1EBE5]">
            <div>
              <h2 className="text-lg font-semibold text-[#17231E]">
                শিক্ষার্থী যাচাইকরণ ফর্ম
              </h2>
              <p className="text-xs text-[#718078] mt-0.5">
                বিশ্ববিদ্যালয়ের আইডি তথ্য দিয়ে আপনার প্রোফাইল যাচাই করুন।
              </p>
            </div>
            <span className={`text-xs font-semibold whitespace-nowrap ${statusMeta.color}`}>
              {statusMeta.label}
            </span>
          </div>

          <form onSubmit={handleVerificationSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#718078] mb-1">
                পূর্ণ নাম *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">
                স্টুডেন্ট আইডি *
              </label>
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="যেমন: 21701042"
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm tabular-nums text-[#17231E] focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">
                সেশন *
              </label>
              <input
                type="text"
                required
                value={session}
                onChange={(e) => setSession(e.target.value)}
                placeholder="যেমন: ২০২১-২২"
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#718078] mb-1">
                বিভাগ / ইনস্টিটিউট *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="যেমন: অর্থনীতি বিভাগ"
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#718078] mb-1">
                ফোন নম্বর (ঐচ্ছিক)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm tabular-nums text-[#17231E] focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>যাচাইয়ের জন্য জমা দিন</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right Column: Ride History & Storage/Role Controls */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="glass-surface rounded-3xl p-5 space-y-3.5">
            <h2 className="text-base font-semibold text-[#17231E] pb-2.5 border-b border-[#E1EBE5]">
              পূর্ববর্তী রাইড ইতিহাস
            </h2>
            <div className="space-y-3">
              {rideHistory.map((item) => (
                <div
                  key={item.id}
                  className="pb-3 border-b border-[#E1EBE5]/70 last:border-b-0 last:pb-0 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#17231E] truncate">
                      {item.fromName} → {item.toName}
                    </p>
                    <p className="text-xs text-[#718078] mt-0.5">
                      {getVehicleLabel(item.vehicle)} · {item.dateLabel} · {toBnDigits(item.partnerCount)} জন
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-semibold text-[#17231E]">
                      {formatPerPersonBdt(item.paidFare)}
                    </p>
                    <p className="text-xs text-[#087F5B]">
                      সাশ্রয় {formatPerPersonBdt(item.savedFare)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Firebase / Local Mode Info + Demo Role Switcher */}
          <div className="glass-surface rounded-3xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#17231E]">সংযোগ ও ভূমিকা</h2>
            <p className="text-xs text-[#718078] leading-relaxed">
              {isFirebaseConfigured
                ? 'Firebase Auth ও Firestore সংযুক্ত আছে।'
                : 'বর্তমানে localStorage মোডে চলছে। Firebase কী যোগ করার নির্দেশনা প্রকল্পের FIREBASE_SETUP.md ফাইলে এবং src/firebase/config.ts-এ দেওয়া আছে।'}
            </p>
            <div className="pt-2 border-t border-[#E1EBE5]">
              <p className="text-xs font-medium text-[#718078] mb-2">
                পরীক্ষার জন্য ভূমিকা পরিবর্তন করুন (অ্যাডমিন প্যানেল শুধুমাত্র অ্যাডমিন দেখতে পাবেন):
              </p>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E8F5EF]/80 border border-[#E1EBE5]">
                <button
                  type="button"
                  onClick={() => switchDemoRole('student')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
                    user.role === 'student'
                      ? 'bg-white text-[#075B45] shadow-xs'
                      : 'text-[#718078]'
                  }`}
                >
                  শিক্ষার্থী
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoRole('admin')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
                    user.role === 'admin'
                      ? 'bg-white text-[#075B45] shadow-xs'
                      : 'text-[#718078]'
                  }`}
                >
                  অ্যাডমিন
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
