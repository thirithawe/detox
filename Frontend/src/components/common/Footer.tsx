import { AquaBloomLogo } from '../../assets/AquaBloomLogo';
import { useSettings } from '../../hooks/useSettings';

export function Footer() {
  const { t } = useSettings();

  return (
    <footer className="bg-[#183B2B] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <AquaBloomLogo light size="sm" />
          <p className="text-xs text-white/75 mt-3 max-w-md">{t('footerDesc')}</p>
        </div>
        <div className="text-xs text-white/75 space-y-1">
          <p className="font-semibold text-[#E9D85A]">{t('footerCod')}</p>
          <p>© {new Date().getFullYear()} AquaBloom Detox Water Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
