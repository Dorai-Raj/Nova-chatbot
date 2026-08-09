import MarkdownContent from './MarkdownContent.jsx';
import { AlertIcon, CatIcon } from './Icons.jsx';

/**
 * A single message in the thread.
 * - user: right-aligned indigo bubble
 * - assistant: left-aligned card with Charle's avatar + markdown rendering
 * - error: compact red card (transient, shown by the chat panel)
 */
export default function MessageBubble({ message }) {
  if (message.role === 'user') {
    return (
      <div className="fade-up flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm text-white shadow-md shadow-violet-200 sm:max-w-[75%]">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  if (message.role === 'error') {
    return (
      <div className="fade-up flex justify-start">
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  // Assistant message with Charle's avatar.
  return (
    <div className="fade-up flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
        <CatIcon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0 max-w-[85%] rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm sm:max-w-[75%]">
        <p className="mb-1 text-xs font-bold text-violet-600">Charle</p>
        <MarkdownContent text={message.content} />
      </div>
    </div>
  );
}
