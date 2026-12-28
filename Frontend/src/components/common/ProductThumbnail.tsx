import { useEffect, useState } from 'react';
import { Droplets } from 'lucide-react';

interface ProductThumbnailProps {
  src?: string | null;
  alt?: string;
  variant?: 'card' | 'detail' | 'table';
}

export function ProductThumbnail({ src, alt, variant = 'card' }: ProductThumbnailProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt || 'Detox Water'}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    );
  }

  if (variant === 'table') {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F8F7EF]">
        <Droplets className="w-5 h-5 text-[#1B5E3B]" />
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="w-36 h-52 rounded-3xl bg-gradient-to-b from-[#78B96D]/50 to-[#1B5E3B]/30 border-2 border-[#1B5E3B]/25 flex flex-col items-center justify-center shadow-lg">
        <Droplets className="w-12 h-12 text-[#1B5E3B]" />
        <span className="text-xs font-bold text-[#1B5E3B] mt-2 tracking-widest">AQUABLOOM</span>
      </div>
    );
  }

  return (
    <div className="w-20 h-28 rounded-2xl bg-gradient-to-b from-[#78B96D]/40 to-[#1B5E3B]/25 border-2 border-[#1B5E3B]/20 flex flex-col items-center justify-center shadow-inner group-hover:scale-105 transition">
      <Droplets className="w-8 h-8 text-[#1B5E3B]" />
      <span className="text-[10px] font-bold text-[#1B5E3B] mt-1 tracking-wider">DETOX</span>
    </div>
  );
}
