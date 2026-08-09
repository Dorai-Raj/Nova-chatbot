import { useState } from 'react';
import { CatIcon } from './Icons.jsx';

/**
 * Login page — name + email only (no passwords; email is the unique id).
 * On success the parent stores the token and swaps to the chat interface.
 */
export default function Login({ onLogin, error }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) return setFormError('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setFormError('Please enter a valid email address.');
    }

    setBusy(true);
    try {
      await onLogin(name.trim(), email.trim().toLowerCase());
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 ' +
    'placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 ' +
    'focus:outline-none transition';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-100 via-slate-100 to-amber-100 p-4">
      <div className="fade-up w-full max-w-md">
        {/* Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-300">
            <CatIcon className="h-9 w-9" />
          </div>
          <h1 className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-4xl font-extrabold text-transparent">
            Charle
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Your friendly AI assistant, powered by Google Gemini.
          </p>
        </div>

        {/* Login card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white bg-white/80 p-6 shadow-xl shadow-slate-200 backdrop-blur"
        >
          <h2 className="mb-1 text-lg font-semibold text-slate-800">Welcome back</h2>
          <p className="mb-5 text-sm text-slate-500">
            Just your name and email — no password needed.
          </p>

          <label className="mb-1.5 block text-sm font-medium text-slate-700">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ada Lovelace"
            className={inputClass}
            autoComplete="name"
            disabled={busy}
          />

          <label className="mb-1.5 mt-4 block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
            autoComplete="email"
            disabled={busy}
          />

          {(formError || error) && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {formError || error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:from-violet-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Signing in…' : 'Start chatting'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Chat history is stored per user on this device&apos;s local server.
        </p>
      </div>
    </div>
  );
}
