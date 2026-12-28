import type React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-white border border-[#1B5E3B]/10 rounded-2xl p-10 text-center shadow-sm">
      {Icon && (
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[#F8F7EF] flex items-center justify-center text-[#1B5E3B]">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-[#183B2B]">{title}</h3>
      {description && <p className="text-sm text-[#183B2B]/70 mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
