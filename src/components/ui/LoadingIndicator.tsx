import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingIndicatorProps {
  label?: string;
  compact?: boolean;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  label = 'Loading...',
  compact = false,
}) => {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B68]">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F3D5E]" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-6 text-sm text-[#525B68]">
      <Loader2 className="h-4 w-4 animate-spin text-[#0F3D5E]" />
      <span>{label}</span>
    </div>
  );
};
