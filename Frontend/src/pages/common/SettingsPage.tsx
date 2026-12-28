import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  Camera,
  Check,
  CheckCircle2,
  Globe,
  Moon,
  Palette,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { authService } from '../../services/authService';
import { settingService } from '../../services/settingService';
import { Avatar } from '../../components/common/Avatar';
import { extractErrorMessage } from '../../utils/formatters';
import type { ColorMode, LanguageCode, UpdateUserSettingRequest } from '../../types';

export function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const { themes, settings, updateSettings, t } = useSettings();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    profileImage: user?.profileImage || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      phone: user?.phone || '',
      profileImage: user?.profileImage || '',
    });
  }, [user]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setError('');
    setTimeout(() => setFeedback(''), 3500);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    try {
      const updatedUser = await settingService.uploadMyProfileImage(file);
      updateUserState(updatedUser);
      setProfileForm((prev) => ({ ...prev, profileImage: updatedUser.profileImage || '' }));
      showFeedback(t('profileUpdated'));
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    try {
      const updated = await authService.updateProfile(profileForm);
      updateUserState(updated);
      showFeedback(t('profileUpdated'));
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSettingChange = async (partial: UpdateUserSettingRequest) => {
    setError('');
    try {
      await updateSettings(partial);
      showFeedback(t('settingsSaved'));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const modeOptions: { id: ColorMode; label: string; icon: LucideIcon }[] = [
    { id: 'LIGHT', label: t('modeLight'), icon: Sun },
    { id: 'DARK', label: t('modeDark'), icon: Moon },
    { id: 'NIGHT', label: t('modeNight'), icon: Sparkles },
  ];

  const langOptions: { code: LanguageCode; label: string; flag: string }[] = [
    { code: 'en', label: t('langEnglish'), flag: '🇬🇧' },
    { code: 'my', label: t('langMyanmar'), flag: '🇲🇲' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-[#183B2B]">{t('settingsTitle')}</h1>
        <p className="text-sm text-[#183B2B]/70 mt-1">{t('settingsSubtitle')}</p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {feedback}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl border border-[#1B5E3B]/15 shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#183B2B]">{t('profileSection')}</h2>

          <div className="flex items-center gap-4">
            <Avatar src={user?.profileImage} name={user?.name} size="lg" />
            <div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold cursor-pointer hover:opacity-90 transition">
                <Camera className="w-4 h-4" />
                {uploadingPhoto ? t('uploadingPhoto') : t('changePhoto')}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePhotoChange}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-[#183B2B]/65 mt-1.5">PNG, JPG, WEBP, GIF (max 5MB)</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">{t('emailAddress')}</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1B5E3B]/15 bg-[#F8F7EF] text-sm opacity-75"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t('fullName')}</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1B5E3B]/20 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t('phoneNumber')}</label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1B5E3B]/20 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:opacity-90 transition disabled:opacity-60"
            >
              {savingProfile ? t('saving') : t('saveProfile')}
            </button>
          </form>
        </section>

        <div className="space-y-6">
          <section className="bg-white rounded-3xl border border-[#1B5E3B]/15 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#183B2B] flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#1B5E3B]" /> {t('languageSection')}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {langOptions.map((lang) => {
                const active = settings.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSettingChange({ language: lang.code })}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      active
                        ? 'bg-[#1B5E3B] text-white border-[#1B5E3B] shadow-sm'
                        : 'bg-[#F8F7EF] text-[#183B2B] border-[#1B5E3B]/15 hover:border-[#1B5E3B]'
                    }`}
                  >
                    <span className="text-xs font-bold">
                      {lang.flag} {lang.label}
                    </span>
                    {active && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-3xl border border-[#1B5E3B]/15 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#183B2B] flex items-center gap-2">
              {settings.notificationsEnabled ? (
                <Bell className="w-5 h-5 text-[#1B5E3B]" />
              ) : (
                <BellOff className="w-5 h-5 text-rose-500" />
              )}
              {t('notificationsSection')}
            </h2>
            <p className="text-xs text-[#183B2B]/70">{t('notificationsDesc')}</p>

            <button
              type="button"
              onClick={() =>
                handleSettingChange({ notificationsEnabled: !settings.notificationsEnabled })
              }
              className={`w-full py-3 px-4 rounded-2xl border flex items-center justify-between font-bold text-xs transition ${
                settings.notificationsEnabled
                  ? 'bg-[#1B5E3B] text-white border-[#1B5E3B]'
                  : 'bg-[#F8F7EF] text-[#183B2B] border-[#1B5E3B]/20'
              }`}
            >
              <span>
                {settings.notificationsEnabled ? t('notificationsOn') : t('notificationsOff')}
              </span>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition flex items-center ${
                  settings.notificationsEnabled
                    ? 'bg-[#E9D85A] justify-end'
                    : 'bg-slate-400 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>
          </section>
        </div>
      </div>

      <section className="bg-white rounded-3xl border border-[#1B5E3B]/15 shadow-sm p-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-[#183B2B] flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#1B5E3B]" /> {t('appearanceSection')}
          </h2>
        </div>

        <div>
          <p className="text-xs font-bold text-[#183B2B]/80 mb-2.5">{t('displayModeLabel')}</p>
          <div className="grid grid-cols-3 gap-3">
            {modeOptions.map((m) => {
              const Icon = m.icon;
              const active = settings.colorMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSettingChange({ colorMode: m.id })}
                  className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                    active
                      ? 'bg-[#1B5E3B] text-white border-[#1B5E3B] shadow-sm'
                      : 'bg-[#F8F7EF] text-[#183B2B] border-[#1B5E3B]/15 hover:border-[#1B5E3B]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-[#183B2B]/80 mb-3">{t('themesLabel')}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {themes.map((theme) => {
              const active = Number(settings.themeId) === Number(theme.id);
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleSettingChange({ themeId: theme.id })}
                  className={`p-3 rounded-2xl border text-left transition relative ${
                    active
                      ? 'border-2 border-[#1B5E3B] ring-2 ring-[#E9D85A] shadow-md'
                      : 'border-[#1B5E3B]/15 hover:border-[#1B5E3B]/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      className="w-5 h-5 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.primaryColor }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.secondaryColor }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.accentColor }}
                    />
                  </div>
                  <p className="text-xs font-bold text-[#183B2B] truncate">{theme.name}</p>
                  {active && (
                    <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#1B5E3B] text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
