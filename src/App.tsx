import { AppProvider, useApp } from './context/AppContext';
import { GlassNav } from './components/GlassNav';
import { Toast } from './components/Toast';
import { OfflineBanner } from './components/OfflineBanner';
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { BoardPage } from './pages/BoardPage';
import { ChatPage } from './pages/ChatPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const { activeTab } = useApp();

  return (
    <div className="min-h-dvh flex flex-col">
      <OfflineBanner />
      <GlassNav />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 md:pb-12">
        {activeTab === 'home' && <HomePage />}
        {activeTab === 'map' && <MapPage />}
        {activeTab === 'board' && <BoardPage />}
        {activeTab === 'chat' && <ChatPage />}
        {activeTab === 'profile' && <ProfilePage />}
        {activeTab === 'admin' && <AdminPage />}
      </main>

      <footer className="hidden md:block border-t border-[#E1EBE5]/80 py-6 mt-auto">
        <div className="mx-auto max-w-6xl px-8 flex items-center justify-between text-xs text-[#718078]">
          <span>সহযাত্রী (SOHOJATRI) — একই পথে, একসাথে।</span>
          <span>চট্টগ্রাম বিশ্ববিদ্যালয় ক্যাম্পাস রাইড শেয়ারিং</span>
        </div>
      </footer>

      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
