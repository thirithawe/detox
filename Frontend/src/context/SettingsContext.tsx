import React, { createContext, useCallback, useEffect, useState } from 'react';
import { settingService } from '../services/settingService';
import { useAuth } from '../hooks/useAuth';
import { translations, type TranslationKey } from '../i18n/translations';
import type { ThemeDto, UpdateUserSettingRequest, UserSettingDto } from '../types';

export interface SettingsContextValue {
  themes: ThemeDto[];
  settings: UserSettingDto;
  updateSettings: (partial: UpdateUserSettingRequest) => Promise<UserSettingDto>;
  t: (key: TranslationKey) => string;
}

export const SettingsContext = createContext<SettingsContextValue | null>(null);

const FALLBACK_THEMES: ThemeDto[] = [
  { id: 1, code: 'aquabloom-forest', name: 'AquaBloom Forest', primaryColor: '#1B5E3B', secondaryColor: '#78B96D', accentColor: '#E9D85A', bgLight: '#F8F7EF', textLight: '#183B2B' },
  { id: 2, code: 'mint-breeze', name: 'Mint Breeze', primaryColor: '#0F766E', secondaryColor: '#5EEAD4', accentColor: '#FDE047', bgLight: '#F0FDFA', textLight: '#134E4A' },
  { id: 3, code: 'lemon-zest', name: 'Lemon Zest', primaryColor: '#854D0E', secondaryColor: '#A3E635', accentColor: '#FACC15', bgLight: '#FEFCE8', textLight: '#422006' },
  { id: 4, code: 'berry-glow', name: 'Berry Antioxidant', primaryColor: '#7E22CE', secondaryColor: '#C084FC', accentColor: '#F472B6', bgLight: '#FAF5FF', textLight: '#3B0764' },
  { id: 5, code: 'matcha-zen', name: 'Matcha Zen', primaryColor: '#3F6212', secondaryColor: '#84CC16', accentColor: '#FDE047', bgLight: '#F7FEE7', textLight: '#1A2E05' },
  { id: 6, code: 'ocean-hydration', name: 'Ocean Hydration', primaryColor: '#0369A1', secondaryColor: '#38BDF8', accentColor: '#FBBF24', bgLight: '#F0F9FF', textLight: '#0C4A6E' },
  { id: 7, code: 'sunset-citrus', name: 'Sunset Citrus', primaryColor: '#C2410C', secondaryColor: '#FB923C', accentColor: '#FACC15', bgLight: '#FFF7ED', textLight: '#431407' },
  { id: 8, code: 'rose-botanical', name: 'Rose Botanical', primaryColor: '#BE123C', secondaryColor: '#FB7185', accentColor: '#FDE047', bgLight: '#FFF1F2', textLight: '#4C0519' },
  { id: 9, code: 'emerald-spa', name: 'Emerald Spa', primaryColor: '#047857', secondaryColor: '#34D399', accentColor: '#FDE68A', bgLight: '#ECFDF5', textLight: '#064E3B' },
  { id: 10, code: 'royal-lavender', name: 'Royal Lavender', primaryColor: '#4338CA', secondaryColor: '#818CF8', accentColor: '#FCD34D', bgLight: '#EEF2FF', textLight: '#1E1B4B' },
];

const LOCAL_SETTINGS_KEY = 'aquabloom_site_settings';

function readLocalSettings(): UserSettingDto {
  try {
    const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
    if (raw) return JSON.parse(raw) as UserSettingDto;
  } catch {
    // ignore
  }
  return {
    themeId: 1,
    theme: FALLBACK_THEMES[0],
    colorMode: 'LIGHT',
    language: 'en',
    notificationsEnabled: true,
  };
}

function applyThemeToDom(settings: UserSettingDto, themesList: ThemeDto[]): void {
  const activeTheme =
    settings.theme ||
    themesList.find((th) => th.id === settings.themeId) ||
    FALLBACK_THEMES[0];

  const mode = settings.colorMode || 'LIGHT';
  const root = document.documentElement;

  root.classList.remove('mode-light', 'mode-dark', 'mode-night');
  root.classList.add(`mode-${mode.toLowerCase()}`);

  root.style.setProperty('--ab-primary', activeTheme.primaryColor);
  root.style.setProperty('--ab-secondary', activeTheme.secondaryColor);
  root.style.setProperty('--ab-accent', activeTheme.accentColor);

  if (mode === 'DARK') {
    root.style.setProperty('--ab-bg', '#0F172A');
    root.style.setProperty('--ab-surface', '#1E293B');
    root.style.setProperty('--ab-surface-alt', '#162032');
    root.style.setProperty('--ab-text', '#F1F5F9');
    root.style.setProperty('--ab-text-muted', '#94A3B8');
    root.style.setProperty('--ab-primary-text', activeTheme.secondaryColor);
    root.style.setProperty('--ab-border', 'rgba(148, 163, 184, 0.22)');
  } else if (mode === 'NIGHT') {
    root.style.setProperty('--ab-bg', '#12101B');
    root.style.setProperty('--ab-surface', '#1D1A2B');
    root.style.setProperty('--ab-surface-alt', '#262238');
    root.style.setProperty('--ab-text', '#F5EFE6');
    root.style.setProperty('--ab-text-muted', '#C2B8AD');
    root.style.setProperty('--ab-primary-text', activeTheme.accentColor);
    root.style.setProperty('--ab-border', 'rgba(233, 216, 90, 0.18)');
  } else {
    root.style.setProperty('--ab-bg', activeTheme.bgLight);
    root.style.setProperty('--ab-surface', '#FFFFFF');
    root.style.setProperty('--ab-surface-alt', activeTheme.bgLight);
    root.style.setProperty('--ab-text', activeTheme.textLight);
    root.style.setProperty('--ab-text-muted', 'rgba(24, 59, 43, 0.72)');
    root.style.setProperty('--ab-primary-text', activeTheme.primaryColor);
    root.style.setProperty('--ab-border', 'rgba(27, 94, 59, 0.15)');
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [themes, setThemes] = useState<ThemeDto[]>(FALLBACK_THEMES);
  const [settings, setSettings] = useState<UserSettingDto>(readLocalSettings);

  useEffect(() => {
    settingService
      .getThemes()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setThemes(list);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    settingService
      .getMySettings()
      .then((serverSettings) => {
        setSettings(serverSettings);
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(serverSettings));
      })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    applyThemeToDom(settings, themes);
  }, [settings, themes]);

  const updateSettings = useCallback(
    async (partial: UpdateUserSettingRequest): Promise<UserSettingDto> => {
      const matchedTheme = partial.themeId
        ? themes.find((th) => th.id === Number(partial.themeId)) || settings.theme
        : settings.theme;

      const optimistic: UserSettingDto = {
        ...settings,
        ...partial,
        theme: matchedTheme,
      };
      setSettings(optimistic);
      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(optimistic));

      if (isAuthenticated) {
        const saved = await settingService.updateMySettings({
          themeId: partial.themeId,
          colorMode: partial.colorMode,
          language: partial.language,
          notificationsEnabled: partial.notificationsEnabled,
        });
        setSettings(saved);
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(saved));
        return saved;
      }
      return optimistic;
    },
    [isAuthenticated, settings, themes]
  );

  const t = useCallback(
    (key: TranslationKey): string => {
      const lang = settings.language === 'my' ? 'my' : 'en';
      return translations[lang][key] || translations.en[key] || key;
    },
    [settings.language]
  );

  return (
    <SettingsContext.Provider
      value={{
        themes,
        settings,
        updateSettings,
        t,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}
