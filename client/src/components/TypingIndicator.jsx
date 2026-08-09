/**
 * Animated "Charle is typing…" indicator shown while the AI is generating.
 */
export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4.5 w-4.5"
          aria-hidden="true"
        >
          <path d="M7 3.5l1.6 3M17 3.5l-1.6 3" />
          <ellipse cx="12" cy="13" rx="8" ry="7" />
          <circle cx="9.3" cy="12.2" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.7" cy="12.2" r="1" fill="currentColor" stroke="none" />
          <path d="M10.5 16.4c1 .8 2 .8 3 0" />
        </svg>
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="ml-1 text-xs text-slate-400">Charle is typing…</span>
      </div>
    </div>
  );
}
