import { User } from 'lucide-react';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ src, name, size = 'sm' }: AvatarProps) {
  const sizeClass =
    size === 'lg'
      ? 'w-20 h-20 text-xl'
      : size === 'md'
      ? 'w-10 h-10 text-sm'
      : 'w-7 h-7 text-xs';

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Profile'}
        className={`${sizeClass} rounded-full object-cover border border-[#1B5E3B]/25 shrink-0`}
      />
    );
  }

  const initials = (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div
      className={`${sizeClass} rounded-full bg-[#1B5E3B] text-white font-bold flex items-center justify-center shrink-0`}
    >
      {initials || <User className="w-4 h-4" />}
    </div>
  );
}
