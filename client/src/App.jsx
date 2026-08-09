import { useCallback, useEffect, useRef, useState } from 'react';
import Login from './components/Login.jsx';
import Sidebar from './components/Sidebar.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import { CatIcon } from './components/Icons.jsx';
import {
  clearToken,
  createChat,
  deleteChat,
  fetchChat,
  fetchChats,
  fetchMe,
  getToken,
  login,
  logout,
  renameChat,
  sendMessage,
  setToken,
} from './api.js';

/** An empty draft state used for "New Chat" (not yet saved to the DB). */
const EMPTY_CHAT = { id: null, title: 'New Chat', messages: [] };

/** Derive a sidebar-friendly title from the first user message. */
function titleFromMessage(text) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 45 ? `${clean.slice(0, 45)}…` : clean;
}

export default function App() {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(null);

  // Bootstrapping state: validating the stored session on page load.
  const [booting, setBooting] = useState(() => Boolean(getToken()));

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(EMPTY_CHAT);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  // Remember the chat a failed send created, so we can clean it up.
  const createdChatIdRef = useRef(null);

  // -------------------------------------------------------------------
  // Session bootstrap: restore the login from localStorage.
  // -------------------------------------------------------------------
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    fetchMe()
      .then(({ user }) => {
        if (cancelled) return;
        setUser(user);
        refreshChats();
      })
      .catch(() => {
        if (cancelled) return;
        clearToken();
        setTokenState(null);
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const refreshChats = useCallback(async () => {
    try {
      const { chats } = await fetchChats();
      setChats(chats);
    } catch (err) {
      handleApiError(err);
    }
  }, []);

  const refreshChatsRef = useRef(refreshChats);
  refreshChatsRef.current = refreshChats;

  /** Friendly message + special handling for session expiry. */
  const handleApiError = (err) => {
    if (err.status === 401) return handleLogout();
    if (err.status === 503) {
      setError('Charle has no Gemini API key yet. Add GOOGLE_API_KEY to server/.env and restart the server.');
      return;
    }
    setError(err.message || 'Something went wrong. Please try again.');
  };

  // ---------------------------------------------------------------
  // Auth actions
  // ---------------------------------------------------------------

  const handleLogin = async (name, email) => {
    const { token, user } = await login(name, email);
    setToken(token);
    setTokenState(token);
    setUser(user);
    setBooting(false);
    refreshChatsRef.current();
  };

  const handleLogout = async () => {
    try {
      await logout(); // best-effort server-side session deletion
    } catch {
      /* ignore network errors during logout */
    }
    clearToken();
    setTokenState(null);
    setUser(null);
    setChats([]);
    setActiveChat(EMPTY_CHAT);
    setError(null);
    setSidebarOpen(false);
  };

  // ---------------------------------------------------------------
  // Chat actions
  // ---------------------------------------------------------------

  const handleNewChat = () => {
    setActiveChat(EMPTY_CHAT);
    setSidebarOpen(false);
    setError(null);
  };

  /** Load a past conversation into the main panel. */
  const handleSelectChat = async (id) => {
    setError(null);
    try {
      const { chat, messages } = await fetchChat(id);
      setActiveChat({ id: chat.id, title: chat.title, messages });
    } catch (err) {
      handleApiError(err);
    }
    setSidebarOpen(false);
  };

  const handleRename = async (id, title) => {
    try {
      const { chat } = await renameChat(id, title);
      setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title: chat.title } : c)));
      if (activeChat.id === id) setActiveChat((prev) => ({ ...prev, title: chat.title }));
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteChat(id);
      setChats((prev) => prev.filter((c) => c.id !== id));
      createdChatIdRef.current = null;
      if (activeChat.id === id) setActiveChat(EMPTY_CHAT);
    } catch (err) {
      handleApiError(err);
    }
  };

  /**
   * Send a message: optimistically shows the user message, calls Gemini,
   * then appends the reply. Creates the chat row on the first message.
   */
  const handleSend = async (text) => {
    setError(null);
    setIsTyping(true);

    // Optimistic local copy of the user's message (id is temporary).
    const tempUserMsg = { id: `temp-${Date.now()}`, role: 'user', content: text };

    let chatId = activeChat.id;
    let createdNow = false;

    try {
      // First message in a "New Chat": create the conversation server-side,
      // using the message as the title.
      if (!chatId) {
        const { chat } = await createChat(titleFromMessage(text));
        chatId = chat.id;
        createdNow = true;
        createdChatIdRef.current = chatId;
        setActiveChat((prev) => ({ ...prev, id: chatId, title: chat.title }));
        refreshChatsRef.current();
      }

      setActiveChat((prev) => ({ ...prev, messages: [...prev.messages, tempUserMsg] }));

      const { reply } = await sendMessage(chatId, text);
      setActiveChat((prev) => ({
        ...prev,
        title: prev.title,
        messages: [...prev.messages, { id: `temp-${Date.now()}`, role: 'assistant', content: reply }],
      }));

      // Keep the sidebar ordering/title fresh.
      createdChatIdRef.current = null;
      refreshChatsRef.current();
    } catch (err) {
      handleApiError(err);
      setActiveChat((prev) => ({
        ...prev,
        messages: [...prev.messages, { id: `temp-err-${Date.now()}`, role: 'error', content: 'I could not get a reply. Please try again.' }],
      }));

      // If the send failed right after creating a brand-new chat, remove the
      // empty chat again so it does not clutter the sidebar.
      if (createdNow && createdChatIdRef.current) {
        try {
          await deleteChat(createdChatIdRef.current);
          createdChatIdRef.current = null;
          setChats((prev) => prev.filter((c) => c.id !== chatId));
          setActiveChat(EMPTY_CHAT);
        } catch {
          /* cleanup is best-effort */
        }
      }
    } finally {
      setIsTyping(false);
    }
  };

  // ---------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------

  // Boot splash while validating the stored session.
  if (booting) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
            <CatIcon className="h-7 w-7" />
          </div>
          <p className="text-sm">Waking Charle up…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} error={error} />;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        chats={chats}
        activeChatId={activeChat.id}
        onSelect={handleSelectChat}
        onNewChat={handleNewChat}
        onRename={handleRename}
        onDelete={handleDelete}
        user={user}
        onLogout={handleLogout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <ChatPanel
        activeChat={activeChat}
        messages={activeChat.messages}
        isTyping={isTyping}
        error={error}
        onDismissError={() => setError(null)}
        onSend={handleSend}
        onOpenSidebar={() => setSidebarOpen(true)}
      />
    </div>
  );
}