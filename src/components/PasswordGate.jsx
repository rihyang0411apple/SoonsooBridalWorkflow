import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { APP_PASSWORD, AUTH_SESSION_KEY } from '../firebase';

export default function PasswordGate({ onUnlock }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.trim() === APP_PASSWORD) {
      setError('');
      try {
        window.sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      } catch {
        // sessionStorage unavailable
      }
      onUnlock();
    } else {
      setError('パスワードが違います。もう一度ご確認ください。');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-stone-200/90 shadow-lg p-7 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200/70 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-medium text-stone-900 tracking-wide">Soonsoo Bridal Workflow</h1>
          <p className="text-xs text-stone-500">スタッフ用パスワードを入力してください</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">パスワード</label>
            <input
              type="password"
              inputMode="numeric"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••"
              autoFocus
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-center text-base tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
            {error && <p className="mt-2 text-xs text-rose-600 text-center">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium transition"
          >
            ログイン
          </button>
        </form>
      </div>
    </div>
  );
}
