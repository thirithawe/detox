import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { AquaBloomLogo } from '../../assets/AquaBloomLogo';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { extractErrorMessage } from '../../utils/formatters';

interface LocationState {
  from?: { pathname?: string };
}

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const loggedInUser = await login(form);
      const from = (location.state as LocationState | null)?.from?.pathname;
      if (loggedInUser.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from || '/', { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setForm({ email, password });
  };

  return (
    <div className="min-h-screen bg-[#F8F7EF] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-[#1B5E3B]/10 p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-block">
            <AquaBloomLogo size="md" />
          </Link>
          <h1 className="text-2xl font-serif font-bold text-[#183B2B] mt-4">{t('welcomeBack')}</h1>
          <p className="text-sm text-[#183B2B]/70 mt-1">{t('signInSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('emailAddress')}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 bg-[#F8F7EF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('passwordLabel')}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 bg-[#F8F7EF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#1B5E3B] text-white font-semibold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
          >
            {submitting ? t('signingInBtn') : t('signInBtn')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 p-3.5 rounded-2xl bg-[#F8F7EF] border border-[#1B5E3B]/10">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B5E3B] mb-2">
            {t('quickDemo')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('aung@aquabloom.com', 'Customer@123')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#1B5E3B]/15 text-xs font-semibold text-[#183B2B] hover:border-[#1B5E3B] transition"
            >
              {t('customerDemo')}
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@aquabloom.com', 'Admin@123')}
              className="px-2.5 py-1.5 rounded-lg bg-[#E9D85A]/40 border border-[#1B5E3B]/15 text-xs font-semibold text-[#183B2B] hover:border-[#1B5E3B] transition"
            >
              {t('adminDemo')}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#183B2B]/75 mt-6">
          {t('newToAquaBloom')}{' '}
          <Link to="/register" className="font-bold text-[#1B5E3B] hover:underline">
            {t('createAccountLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
