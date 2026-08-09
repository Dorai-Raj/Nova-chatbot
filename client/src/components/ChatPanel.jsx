import { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import { CatIcon, MenuIcon, SendIcon } from './Icons.jsx';

// Suggestions shown on the empty welcome screen.
const SUGGESTIONS = [
  'Suggest a fun activity for a rainy Sunday',
  'Explain how batteries work, simply',
  'Write a haiku about cats',
  'Help me plan a study schedule',
];

/**
 * The main chat interface: header with Charle branding, the message thread
 * (auto-scrolling, markdown-rendered replies), and the input bar.
 */
export default function ChatPanel({
  activeChat,
  messages,
  isTyping,
  error,
  onDismissError,
  onSend,
  onOpenSidebar,
}) {
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const endRef = useRef(null);

  // Auto-scroll to the newest message whenever the thread changes.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isTyping]);

  // Auto-grow the input box up to ~5 lines.
  const handleInput = (e) => {
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
    setInput(el.value);
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;
    onSend(text);
    setInput('');
    requestAnimationFrame(() => {
      if (inputRef.current) inputRef.current.style.height = 'auto';
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-slate-100">
      {/* Header */}
      <header className="z-10 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <button
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <MenuIcon />
        </button>
        <div className="hidden h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-white sm:flex">
          <CatIcon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold text-slate-800">
            {activeChat?.title || 'New Chat'}
          </h1>
          <p className="text-[11px] text-slate-400">
            Charle · powered by Gemini
          </p>
        </div>
      </header>

      {/* Message thread */}
      <main className="nice-scroll flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
          {messages.length === 0 && (
            <div className="fade-up mx-auto mt-10 max-w-xl text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
                <CatIcon className="h-9 w-9" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">
                Hi there, I&apos;m <span className="text-violet-600">Charle</span>
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Ask me anything — I&apos;m here to help, explain and create with you.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => onSend(s)}
                    className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-600 shadow-sm transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}

          {isTyping && <TypingIndicator />}
          <div ref={endRef} />
        </div>
      </main>

      {/* Input area */}
      <div className="border-t border-slate-200 bg-white/90 px-4 pb-4 pt-2 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <ErrorBanner message={error} onDismiss={onDismissError} />
          <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 pl-4 shadow-sm focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-200">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={`Ask ${activeChat?.title && activeChat.title !== 'New Chat' ? 'Charle' : 'Charle'} anything…`}
              className="nice-scroll max-h-[140px] w-full resize-none bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200 transition hover:from-violet-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <SendIcon className="h-4.5 w-4.5" />
            </button>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-slate-400">
            Charle can make mistakes — please double-check important info.
          </p>
        </div>
      </div>
    </div>
  );
}