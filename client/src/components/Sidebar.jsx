import { useState } from 'react';
import {
  CatIcon,
  ChatIcon,
  CheckIcon,
  CloseIcon,
  LogoutIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from './Icons.jsx';

/**
 * Helper: label for sidebar grouping (like ChatGPT).
 * Takes an ISO timestamp and returns one of:
 * Today / Yesterday / Previous 7 days / Older
 */
function groupLabel(iso) {
  const date = new Date(iso);
  const now = new Date();
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);

  if (daysAgo <= 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo <= 7) return 'Previous 7 days';
  return 'Older';
}

/**
 * Sidebar: "New chat" button, the user's chat history grouped by date,
 * and the logged-in user card with logout at the bottom.
 */
export default function Sidebar({
  chats,
  activeChatId,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  user,
  onLogout,
  open,
  onClose,
}) {
  // Inline-rename state: which chat is being renamed + the draft title.
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const startRename = (chat) => {
    setRenamingId(chat.id);
    setRenameValue(chat.title);
  };

  const submitRename = (id) => {
    const title = renameValue.trim();
    if (title) onRename(id, title);
    setRenamingId(null);
  };

  const handleDelete = (chat) => {
    // Lightweight confirm before removing a conversation.
    if (window.confirm(`Delete "${chat.title}"? This cannot be undone.`)) {
      onDelete(chat.id);
    }
  };

  // Group chats into sections, preserving newest-first order.
  const groups = [];
  for (const chat of chats) {
    const label = groupLabel(chat.updated_at);
    const group = groups.find((g) => g.label === label);
    if (group) group.items.push(chat);
    else groups.push({ label, items: [chat] });
  }

  return (
    <>
      {/* Mobile overlay behind the drawer */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col bg-white shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 lg:shadow-none ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header: brand + new chat */}
        <div className="flex items-center gap-2 border-b border-slate-100 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
            <CatIcon className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-slate-800">
            Charle
          </span>
          <button
            onClick={onClose}
            className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="p-3">
          <button
            onClick={onNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:from-violet-700 hover:to-indigo-700"
          >
            <PlusIcon className="h-4 w-4" />
            New chat
          </button>
        </div>

        {/* Chat history */}
        <nav className="nice-scroll flex-1 overflow-y-auto px-3 pb-4">
          {groups.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-slate-400">
              No conversations yet.
              <br />
              Start a new chat!
            </p>
          )}

          {groups.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((chat) => (
                  <li key={chat.id} className="group relative">
                    {renamingId === chat.id ? (
                      // Inline rename input
                      <div className="flex items-center gap-1 rounded-lg bg-violet-50 p-1.5">
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') submitRename(chat.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="w-full bg-transparent px-1.5 py-0.5 text-sm text-slate-800 focus:outline-none"
                        />
                        <button
                          onClick={() => submitRename(chat.id)}
                          className="rounded p-1 text-emerald-600 hover:bg-emerald-100"
                          aria-label="Save name"
                        >
                          <CheckIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => onSelect(chat.id)}
                          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 pr-16 text-left text-sm transition ${
                            chat.id === activeChatId
                              ? 'bg-violet-100 text-violet-900'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                          title={chat.title}
                        >
                          <ChatIcon className="h-4 w-4 shrink-0 opacity-60" />
                          <span className="truncate">{chat.title}</span>
                        </button>

                        {/* Hover actions: rename / delete */}
                        <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                          <button
                            onClick={() => startRename(chat)}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                            aria-label="Rename chat"
                          >
                            <PencilIcon className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(chat)}
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                            aria-label="Delete chat"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* User card + logout */}
        <div className="flex items-center gap-3 border-t border-slate-100 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-400 text-sm font-bold text-white">
            {(user?.name || '?').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <button
            onClick={onLogout}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            title="Log out"
            aria-label="Log out"
          >
            <LogoutIcon className="h-4.5 w-4.5" />
          </button>
        </div>
      </aside>
    </>
  );
}
