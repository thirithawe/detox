interface LoadingSpinnerProps {
  label?: string;
}

export function LoadingSpinner({ label = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#1B5E3B]">
      <div className="w-9 h-9 border-4 border-[#78B96D]/30 border-t-[#1B5E3B] rounded-full animate-spin" />
      <p className="text-sm font-medium text-[#183B2B]/75">{label}</p>
    </div>
  );
}
