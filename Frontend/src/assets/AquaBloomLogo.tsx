import { useSettings } from '../hooks/useSettings';

interface AquaBloomLogoProps {
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function AquaBloomLogo({ light = false, size = 'md' }: AquaBloomLogoProps) {
  const { t } = useSettings();
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center shadow-sm ${
          light ? 'bg-white/15 border border-white/25' : 'bg-[#1B5E3B]'
        }`}
      >
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 3C16 3 7 13.2 7 19.5C7 24.47 11.03 28.5 16 28.5C20.97 28.5 25 24.47 25 19.5C25 13.2 16 3 16 3Z"
            fill="#78B96D"
          />
          <path
            d="M16 8.5C13.5 13 11.5 16.5 11.5 19.8C11.5 22.3 13.5 24.3 16 24.3C18.5 24.3 20.5 22.3 20.5 19.8C20.5 16.5 18.5 13 16 8.5Z"
            fill="#E9D85A"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`font-serif font-bold tracking-tight block ${titleSize} ${
            light ? 'text-white' : 'text-[#1B5E3B]'
          }`}
        >
          AquaBloom
        </span>
        <span
          className={`text-[10px] tracking-wider uppercase font-medium block ${
            light ? 'text-[#E9D85A]' : 'text-[#78B96D]'
          }`}
        >
          {t('brandTagline')}
        </span>
      </div>
    </div>
  );
}
