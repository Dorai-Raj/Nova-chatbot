import { AlertIcon, CloseIcon } from './Icons.jsx';

/**
 * Dismissible error banner shown above the message input when a request
 * fails (missing API key, network error, Gemini error, …).
 */
export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="fade-up flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
      <AlertIcon className="h-4 w-4 shrink-0" />
      <p className="min-w-0 flex-1">{message}</p>
      <button
        onClick={onDismiss}
        className="rounded-md p-1 text-rose-400 hover:bg-rose-100 hover:text-rose-600"
        aria-label="Dismiss"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
