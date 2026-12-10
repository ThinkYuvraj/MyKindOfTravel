import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';

export default function AdminLogin() {
  const { adminToken, setAdminSession } = useCms();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredByEnv, setConfiguredByEnv] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (adminToken) {
      navigate('/admin');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/status');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setNeedsSetup(Boolean(data.needsSetup));
            setConfiguredByEnv(Boolean(data.configuredByEnv));
          }
        }
      } catch {
        // Default to standard login form
      } finally {
        if (!cancelled) setCheckingStatus(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [adminToken, navigate]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirmation do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.token) {
        setAdminSession(data.token, data.user?.email || email);
        navigate('/admin');
      } else {
        setError(data.error || 'Could not initialize admin account.');
      }
    } catch {
      setError('Network error while configuring admin account.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.token) {
        setAdminSession(data.token, data.user?.email || email);
        navigate('/admin');
      } else {
        setError(data.error || 'Invalid credentials.');
      }
    } catch {
      setError('An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 p-4">
      <div className="max-w-md w-full bg-neutral-900 rounded-2xl shadow-xl shadow-black/50 p-8 border border-neutral-800">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#E37500] flex items-center justify-center text-white shadow-lg shadow-[#E37500]/25 mx-auto mb-4">
            <span className="font-serif font-bold text-xl">M</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-white">My Kind of Travel</h1>
          <p className="text-neutral-400 text-xs uppercase tracking-widest font-semibold mt-1">
            {needsSetup ? 'Initial Admin Setup' : 'CMS Portal Management'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-950/40 text-red-300 rounded-xl text-sm border border-red-900/50">
            {error}
          </div>
        )}

        {checkingStatus ? (
          <div className="py-8 text-center text-xs text-neutral-400">
            Checking portal configuration...
          </div>
        ) : needsSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#E37500]/10 border border-[#E37500]/30 text-xs text-neutral-200 leading-relaxed">
              Create your administrator login to claim access to the CMS portal. You can change these credentials anytime after signing in.
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-300 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:ring-2 focus:ring-[#E37500] focus:border-[#E37500] outline-none transition-all placeholder-neutral-500 text-sm"
                placeholder="admin@yourdomain.com"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-300 mb-1.5">
                Password (min. 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:ring-2 focus:ring-[#E37500] focus:border-[#E37500] outline-none transition-all placeholder-neutral-500 text-sm"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-300 mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:ring-2 focus:ring-[#E37500] focus:border-[#E37500] outline-none transition-all placeholder-neutral-500 text-sm"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-70 shadow-md shadow-[#E37500]/20 cursor-pointer"
            >
              {loading ? 'Creating Admin Account...' : 'Create Admin & Enter Portal'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5">
            {configuredByEnv && (
              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400">
                Sign in with the administrator credentials configured in environment secrets.
              </div>
            )}
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-300 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:ring-2 focus:ring-[#E37500] focus:border-[#E37500] outline-none transition-all placeholder-neutral-500 text-sm"
                placeholder="Please enter your email"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:ring-2 focus:ring-[#E37500] focus:border-[#E37500] outline-none transition-all placeholder-neutral-500 text-sm"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-70 shadow-md shadow-[#E37500]/20 cursor-pointer"
            >
              {loading ? 'Authenticating...' : 'Sign In to Portal'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-neutral-800 flex items-center justify-end text-xs text-neutral-400">
          <Link to="/" className="hover:text-white transition-colors">
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
