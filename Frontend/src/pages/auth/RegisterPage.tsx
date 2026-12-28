import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ArrowRight, Camera } from 'lucide-react';
import { AquaBloomLogo } from '../../assets/AquaBloomLogo';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { settingService } from '../../services/settingService';
import { Avatar } from '../../components/common/Avatar';
import { extractErrorMessage } from '../../utils/formatters';

export function RegisterPage() {
  const { register } = useAuth();
  const { t } = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    profileImage: '',
  });
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    setUploadingPhoto(true);
    setError('');
    try {
      const uploadedUrl = await settingService.uploadProfileOnRegister(file);
      setForm((prev) => ({ ...prev, profileImage: uploadedUrl }));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload profile photo.'));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7EF] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-[#1B5E3B]/10 p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-block">
            <AquaBloomLogo size="md" />
          </Link>
          <h1 className="text-2xl font-serif font-bold text-[#183B2B] mt-4">
            {t('createAccountTitle')}
          </h1>
          <p className="text-sm text-[#183B2B]/70 mt-1">{t('registerSubtitle')}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center gap-2 pb-2">
            <Avatar src={previewUrl || form.profileImage} name={form.name} size="lg" />
            <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/20 text-xs font-bold text-[#1B5E3B] cursor-pointer hover:border-[#1B5E3B] transition">
              <Camera className="w-3.5 h-3.5" />
              {uploadingPhoto ? t('uploadingPhoto') : t('uploadProfilePhoto')}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handlePhotoSelect}
                disabled={uploadingPhoto}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('fullName')}</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 bg-[#F8F7EF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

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
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('phoneNumber')}</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="09-xxx-xxx-xxx"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 bg-[#F8F7EF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#183B2B] mb-1.5">{t('passwordMin')}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#1B5E3B]/60 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1B5E3B]/20 bg-[#F8F7EF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E3B]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || uploadingPhoto}
            className="w-full py-2.5 rounded-xl bg-[#1B5E3B] text-white font-semibold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
          >
            {submitting ? t('creatingAccountBtn') : t('createAccountBtn')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#183B2B]/75 mt-6">
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="font-bold text-[#1B5E3B] hover:underline">
            {t('signInBtn')}
          </Link>
        </p>
      </div>
    </div>
  );
}
