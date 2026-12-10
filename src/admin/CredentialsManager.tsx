import React, { useState, useEffect, useCallback } from 'react';
import { KeyRound, Shield, Mail, Lock, CheckCircle2, AlertCircle, Building } from 'lucide-react';
import { useCms } from '../context/CmsContext';

interface CredentialsManagerProps {
  companyInfo: any;
  setCompanyInfo: React.Dispatch<React.SetStateAction<any>>;
}

export const CredentialsManager: React.FC<CredentialsManagerProps> = ({
  companyInfo,
  setCompanyInfo,
}) => {
  const { adminToken, adminEmail, setAdminSession, logoutAdmin } = useCms();
  const [currentEmail, setCurrentEmail] = useState(adminEmail || '');
  const [lastUpdated, setLastUpdated] = useState('');
  const [configuredByEnv, setConfiguredByEnv] = useState(false);

  // Form State
  const [newEmail, setNewEmail] = useState(adminEmail || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingCreds, setSavingCreds] = useState(false);
  const [credsSuccess, setCredsSuccess] = useState('');
  const [credsError, setCredsError] = useState('');

  const fetchProfile = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        logoutAdmin();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setCurrentEmail(data.email || adminEmail || '');
        setNewEmail(data.email || adminEmail || '');
        setLastUpdated(data.lastUpdated || '');
        setConfiguredByEnv(Boolean(data.configuredByEnv));
      }
    } catch (e) {
      console.error('Failed to load profile:', e);
    }
  }, [adminToken, adminEmail, logoutAdmin]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredsError('');
    setCredsSuccess('');

    if (!currentPassword) {
      setCredsError('Please enter your current password to authorize changes.');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setCredsError('New password and confirmation do not match.');
      return;
    }

    if (newPassword && newPassword.length < 8) {
      setCredsError('New password must be at least 8 characters long.');
      return;
    }

    setSavingCreds(true);
    try {
      const res = await fetch('/api/auth/update-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        },
        body: JSON.stringify({
          currentPassword,
          newEmail,
          newPassword: newPassword || undefined,
        }),
      });

      if (res.status === 401) {
        const errData = await res.json().catch(() => ({}));
        setCredsError(errData.error || 'Authentication failed.');
        if (!errData.error?.toLowerCase().includes('current password')) {
          logoutAdmin();
        }
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setCredsSuccess(data.message || 'Credentials updated successfully!');
        const updatedEmail = data.user?.email || newEmail;
        setCurrentEmail(updatedEmail);
        if (data.token) {
          setAdminSession(data.token, updatedEmail);
        }
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setCredsError(data.error || 'Failed to update credentials.');
      }
    } catch {
      setCredsError('Network error while updating credentials.');
    } finally {
      setSavingCreds(false);
    }
  };

  const handleCompanyChange = (field: string, value: string) => {
    setCompanyInfo((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="p-6 space-y-10">
      {/* 1. Admin Credentials Card */}
      <div className="space-y-6">
        <div className="pb-4 border-b border-[#262626]">
          <div className="flex items-center gap-2 text-[#E37500] font-bold text-xs uppercase tracking-widest mb-1">
            <KeyRound className="w-4 h-4" />
            <span>Security & Access Control</span>
          </div>
          <h3 className="text-xl font-serif font-bold text-white">CMS Admin Credentials</h3>
          <p className="text-sm text-[#A3A3A3]/70 mt-1">
            Safely change the administrator login email and password stored on the backend.
          </p>
        </div>

        {/* Current Info Banner */}
        <div className="p-4 rounded-xl bg-[#121212] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#A3A3A3]">
            <Shield className="w-4 h-4 text-[#E37500]" />
            <span>Active Admin Login: <strong className="text-white font-mono">{currentEmail}</strong></span>
          </div>
          {lastUpdated && (
            <span className="text-[#A3A3A3]/50">
              Last modified: {new Date(lastUpdated).toLocaleDateString()}
            </span>
          )}
        </div>

        {/* Feedback alerts */}
        {credsSuccess && (
          <div className="p-4 rounded-xl bg-[#E37500]/15 border border-[#E37500]/30 text-[#E37500] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{credsSuccess}</span>
          </div>
        )}

        {credsError && (
          <div className="p-4 rounded-xl bg-[#121212] border border-[#E37500]/30 text-[#FFFFFF] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#E37500]" />
            <span>{credsError}</span>
          </div>
        )}

        {/* Env Override Notice */}
        {configuredByEnv && (
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-800/50 text-amber-200 text-xs leading-relaxed">
            Admin login credentials are currently managed by server environment variables (<code className="font-mono">ADMIN_EMAIL</code> / <code className="font-mono">ADMIN_PASSWORD</code>). Update those in Settings → Secrets to change credentials.
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleUpdateCredentials} className="space-y-4 max-w-2xl">
          <div>
            <label className="block text-xs uppercase tracking-wider font-bold text-[#A3A3A3] mb-1.5">
              Admin Login Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                disabled={configuredByEnv}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="w-full pl-10 pr-4 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500] disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#A3A3A3] mb-1.5">
                New Password (Optional)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  disabled={configuredByEnv}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 characters (optional)"
                  className="w-full pl-10 pr-4 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500] disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-bold text-[#A3A3A3] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  disabled={configuredByEnv}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-10 pr-4 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500] disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-[#C66500] mb-1.5">
              Current Password (Required for verification)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C66500] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                disabled={configuredByEnv}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
                className="w-full pl-10 pr-4 py-2 bg-[#121212] border border-[#E37500]/60 text-white rounded-xl text-sm outline-none focus:border-[#E37500] disabled:opacity-50"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingCreds || configuredByEnv}
              className="px-6 py-2.5 rounded-xl bg-[#E37500] hover:bg-[#C66500] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-[#E37500]/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {savingCreds ? 'Updating Security...' : 'Update Admin Credentials'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Company Information Card */}
      <div className="space-y-6 pt-6 border-t border-[#262626]">
        <div className="pb-4 border-b border-[#262626]">
          <div className="flex items-center gap-2 text-[#E37500] font-bold text-xs uppercase tracking-widest mb-1">
            <Building className="w-4 h-4" />
            <span>Brand & Agency Metadata</span>
          </div>
          <h3 className="text-xl font-serif font-bold text-white">Company & Concierge Contacts</h3>
          <p className="text-sm text-[#A3A3A3]/70 mt-1">
            Details rendered across the website footer, contact form headers, and WhatsApp triggers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
          <div>
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">Agency Name</label>
            <input
              type="text"
              value={companyInfo?.name || ''}
              onChange={(e) => handleCompanyChange('name', e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">Tagline</label>
            <input
              type="text"
              value={companyInfo?.tagline || ''}
              onChange={(e) => handleCompanyChange('tagline', e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">Display Phone Number</label>
            <input
              type="text"
              value={companyInfo?.phone || ''}
              onChange={(e) => handleCompanyChange('phone', e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">WhatsApp Raw Number (No spaces)</label>
            <input
              type="text"
              value={companyInfo?.phoneRaw || ''}
              onChange={(e) => handleCompanyChange('phoneRaw', e.target.value)}
              placeholder="+919876543210"
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">Concierge Email</label>
            <input
              type="email"
              value={companyInfo?.email || ''}
              onChange={(e) => handleCompanyChange('email', e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">Years of Crafting Journeys</label>
            <input
              type="text"
              value={companyInfo?.yearsCrafting || ''}
              onChange={(e) => handleCompanyChange('yearsCrafting', e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#A3A3A3] mb-1">Philosophy Statement</label>
            <textarea
              rows={3}
              value={companyInfo?.philosophy || ''}
              onChange={(e) => handleCompanyChange('philosophy', e.target.value)}
              className="w-full px-3.5 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-sm outline-none focus:border-[#E37500]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
