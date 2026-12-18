import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-2xl bg-[#17231E] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
      role="status"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#B6E6D4]" />
      <span>অফলাইন মোড — সংরক্ষিত ক্যাম্পাস তথ্য ও ভাড়া তালিকা দেখানো হচ্ছে।</span>
    </div>
  );
}
