import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Toast() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
        ? AlertCircle
        : Info;

  const accentClass =
    toast.type === 'success'
      ? 'text-[#B6E6D4]'
      : toast.type === 'error'
        ? 'text-red-300'
        : 'text-emerald-200';

  return (
    <div
      className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] w-fit flex items-center gap-2.5 rounded-2xl bg-[#17231E] text-white px-4 py-3 text-sm shadow-2xl border border-white/10"
      role="status"
    >
      <Icon className={`h-4 w-4 shrink-0 ${accentClass}`} />
      <span className="leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={dismissToast}
        className="ml-1 p-1 rounded-lg text-white/70 hover:text-white cursor-pointer"
        aria-label="বন্ধ করুন"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
