import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  EyeOff,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getRelativeBnTime,
  getVehicleLabel,
  toBnDigits,
} from '../utils/bengali';

const QUICK_REPLIES = [
  'আমি এখন বের হচ্ছি।',
  '৫ মিনিট অপেক্ষা করবেন?',
  'রিকশা পাওয়া গেছে।',
];

export function ChatPage() {
  const {
    user,
    threads,
    messages,
    sendChatMessage,
    markThreadRead,
    setActiveTab,
  } = useApp();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(
    threads[0]?.id ?? null,
  );
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [draft, setDraft] = useState('');
  const [anonymousMode, setAnonymousMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) ?? null,
    [threads, selectedThreadId],
  );

  const threadMessages = useMemo(
    () => messages.filter((m) => m.threadId === selectedThreadId),
    [messages, selectedThreadId],
  );

  useEffect(() => {
    if (!selectedThreadId && threads.length > 0) {
      setSelectedThreadId(threads[0].id);
    }
  }, [threads, selectedThreadId]);

  useEffect(() => {
    if (activeThread) {
      if (activeThread.confirmed) {
        setAnonymousMode(false);
      }
      if (activeThread.unreadCount > 0) {
        markThreadRead(activeThread.id);
      }
    }
  }, [activeThread?.id, activeThread?.confirmed]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setMobileShowDetail(true);
    markThreadRead(threadId);
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendChatMessage(
      activeThread.id,
      draft.trim(),
      Boolean(anonymousMode && !activeThread.confirmed),
    );
    setDraft('');
  };

  if (!user) {
    return (
      <div className="py-12">
        <div className="max-w-md mx-auto glass-surface rounded-3xl p-8 text-center">
          <MessageCircle className="h-10 w-10 text-[#087F5B] mx-auto" />
          <h1 className="mt-4 text-xl font-bold text-[#17231E]">
            রাইড চ্যাট ব্যবহার করতে লগইন করুন
          </h1>
          <p className="mt-2 text-sm text-[#718078]">
            নিশ্চিত হওয়া সহযাত্রীদের সাথে সরাসরি যোগাযোগ করতে প্রোফাইল থেকে সাইন ইন করুন।
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="mt-5 min-h-[46px] px-6 rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] cursor-pointer"
          >
            প্রোফাইলে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6 pt-2">
      <div>
        <p className="text-xs font-medium text-[#087F5B]">সহযাত্রী বার্তা</p>
        <h1 className="text-2xl font-bold text-[#17231E]">রাইড চ্যাট</h1>
      </div>

      {threads.length === 0 ? (
        <div className="glass-surface rounded-3xl p-12 text-center">
          <MessageCircle className="h-10 w-10 text-[#718078]/60 mx-auto" />
          <h2 className="mt-4 text-lg font-semibold text-[#17231E]">
            এখনো কোনো কথোপকথন নেই
          </h2>
          <p className="mt-1.5 text-sm text-[#718078] max-w-sm mx-auto">
            যেকোনো রাইডে "যোগ দিতে অনুরোধ করুন" বোতামে চাপলে এখানে স্বয়ংক্রিয়ভাবে চ্যাট থ্রেড তৈরি হবে।
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] cursor-pointer"
          >
            রাইড খুঁজুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[540px]">
          {/* Thread List */}
          <aside
            className={`lg:col-span-4 glass-surface rounded-3xl p-3 flex flex-col gap-1.5 ${
              mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
            aria-label="চ্যাট তালিকা"
          >
            {threads.map((thread) => {
              const active = thread.id === selectedThreadId;
              const lastMsg = [...messages]
                .reverse()
                .find((m) => m.threadId === thread.id);

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => handleSelectThread(thread.id)}
                  className={`w-full text-left p-3.5 rounded-2xl transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E8F5EF] border border-[#087F5B]/20'
                      : 'hover:bg-[#F8FBF9] border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#17231E] truncate">
                      {thread.partnerName}
                    </p>
                    <span className="text-[11px] text-[#718078] whitespace-nowrap tabular-nums shrink-0">
                      {getRelativeBnTime(thread.lastMessageAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#075B45] truncate">
                    {thread.routeLabel}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="text-xs text-[#718078] truncate">
                      {lastMsg ? lastMsg.text : 'নতুন কথোপকথন'}
                    </p>
                    {thread.unreadCount > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#087F5B] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums shrink-0">
                        {toBnDigits(thread.unreadCount)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#718078]">
                    {thread.confirmed ? 'নিশ্চিত রাইড' : 'অনুমোদন অপেক্ষমাণ (বেনামী মোড উপলব্ধ)'}
                    <span aria-hidden="true"> · </span>
                    {getVehicleLabel(thread.vehicle)}
                  </p>
                </button>
              );
            })}
          </aside>

          {/* Active Conversation Pane */}
          <section
            className={`lg:col-span-8 glass-surface rounded-3xl overflow-hidden flex flex-col ${
              !mobileShowDetail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {activeThread ? (
              <>
                {/* Thread Header */}
                <div className="p-4 border-b border-[#E1EBE5] bg-white/70 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="lg:hidden h-10 w-10 rounded-full flex items-center justify-center text-[#17231E] hover:bg-[#E8F5EF] cursor-pointer shrink-0"
                      aria-label="তালিকায় ফিরুন"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-[#17231E] flex items-center gap-1.5 truncate">
                        <span>{activeThread.partnerName}</span>
                        {activeThread.confirmed && (
                          <ShieldCheck className="h-4 w-4 text-[#087F5B] shrink-0" />
                        )}
                      </h2>
                      <p className="text-xs text-[#718078] truncate">
                        {activeThread.routeLabel} · {activeThread.departureLabel}
                      </p>
                    </div>
                  </div>

                  {/* Anonymous Mode Toggle before confirmation */}
                  {!activeThread.confirmed ? (
                    <button
                      type="button"
                      onClick={() => setAnonymousMode((prev) => !prev)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                        anonymousMode
                          ? 'bg-[#17231E] text-white border-[#17231E]'
                          : 'bg-white text-[#17231E] border-[#E1EBE5] hover:bg-[#E8F5EF]'
                      }`}
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>বেনামী: {anonymousMode ? 'চালু' : 'বন্ধ'}</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#075B45] whitespace-nowrap shrink-0">
                      <Lock className="h-3.5 w-3.5" />
                      <span>নিশ্চিত রাইড</span>
                    </span>
                  )}
                </div>

                {/* Anonymous Mode Notice */}
                {!activeThread.confirmed && anonymousMode && (
                  <div className="px-4 py-2 bg-[#17231E]/5 border-b border-[#E1EBE5] text-xs text-[#17231E]">
                    বেনামী মোড চালু আছে — রাইড নিশ্চিত না হওয়া পর্যন্ত আপনার নাম "বেনামী সহযাত্রী" হিসেবে যাবে।
                  </div>
                )}

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FBF9]/50 max-h-[420px]">
                  {threadMessages.map((msg) => {
                    const isMine = msg.senderId === user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[11px] text-[#718078] mb-1 px-1">
                          {msg.isAnonymous ? 'বেনামী সহযাত্রী' : msg.senderName}
                        </span>
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-[#087F5B] text-white rounded-br-sm'
                              : 'bg-white border border-[#E1EBE5] text-[#17231E] rounded-bl-sm'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="mt-1 text-[10px] text-[#718078] px-1 tabular-nums">
                          {getRelativeBnTime(msg.timestamp)}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Replies + Input */}
                <div className="p-3.5 border-t border-[#E1EBE5] bg-white/90 space-y-2.5">
                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                    {QUICK_REPLIES.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => setDraft(reply)}
                        className="px-3 py-1.5 rounded-lg bg-[#E8F5EF]/80 text-xs text-[#075B45] hover:bg-[#E8F5EF] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleSend} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={
                        anonymousMode && !activeThread.confirmed
                          ? 'বেনামীভাবে বার্তা লিখুন...'
                          : 'বার্তা লিখুন...'
                      }
                      className="flex-1 min-h-[46px] rounded-xl border border-[#E1EBE5] bg-[#F8FBF9] px-4 text-sm text-[#17231E] placeholder:text-[#718078] focus:border-[#087F5B] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      className="h-[46px] w-[46px] rounded-xl bg-[#087F5B] text-white flex items-center justify-center hover:bg-[#075B45] disabled:opacity-45 cursor-pointer shrink-0 transition-colors"
                      aria-label="বার্তা পাঠান"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#718078]">
                বাম তালিকা থেকে একটি কথোপকথন নির্বাচন করুন।
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
