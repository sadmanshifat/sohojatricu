import {
  Home,
  MapPin,
  MessageCircle,
  LayoutList,
  User,
} from 'lucide-react';
import type { ActiveTab } from '../types';
import { useApp } from '../context/AppContext';
import { toBnDigits } from '../utils/bengali';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; Icon: typeof Home }> = [
  { id: 'home', label: 'হোম', Icon: Home },
  { id: 'map', label: 'ম্যাপ', Icon: MapPin },
  { id: 'board', label: 'বোর্ড', Icon: LayoutList },
  { id: 'chat', label: 'চ্যাট', Icon: MessageCircle },
  { id: 'profile', label: 'প্রোফাইল', Icon: User },
];

export function GlassNav() {
  const { activeTab, setActiveTab, threads, user } = useApp();
  const totalUnread = threads.reduce((acc, t) => acc + t.unreadCount, 0);

  const handleNavClick = (id: ActiveTab) => {
    setActiveTab(id);
  };

  return (
    <>
      {/* Desktop Top Header — Clean 3-Zone Contract */}
      <header className="hidden md:block sticky top-0 z-40 px-4 lg:px-8 pt-3">
        <div className="mx-auto max-w-6xl glass-nav rounded-2xl px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-xl font-bold tracking-tight text-[#075B45] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087F5B]"
          >
            সহযাত্রী
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="flex items-center gap-6" aria-label="প্রধান নেভিগেশন">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activeTab === id || (id === 'profile' && activeTab === 'admin');
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#087F5B]'
                      : 'text-[#718078] hover:text-[#17231E]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {label}
                    {id === 'chat' && totalUnread > 0 && (
                      <span className="text-xs font-semibold text-[#087F5B] tabular-nums">
                        ({toBnDigits(totalUnread)})
                      </span>
                    )}
                  </span>
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full bg-[#087F5B]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick(user ? 'board' : 'profile')}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[#087F5B] text-sm font-medium text-white hover:bg-[#075B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F5B]"
            >
              {user ? 'রাইড পোস্ট করুন' : 'লগইন করুন'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Glass Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-safe pointer-events-none"
        aria-label="মোবাইল নেভিগেশন"
      >
        <div className="pointer-events-auto mx-auto max-w-md glass-nav rounded-2xl px-1.5 py-1.5 grid grid-cols-5 items-center">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id || (id === 'profile' && activeTab === 'admin');
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                className={`relative flex flex-col items-center justify-center min-h-[50px] rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-[#E8F5EF] text-[#075B45]'
                    : 'text-[#718078] hover:text-[#17231E]'
                }`}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={isActive ? 2.3 : 1.85}
                />
                <span className="mt-0.5 text-[11px] font-medium leading-tight whitespace-nowrap">
                  {label}
                </span>
                {id === 'chat' && totalUnread > 0 && (
                  <span className="absolute top-1 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#087F5B] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                    {toBnDigits(totalUnread)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
