import React from 'react';
import { ArrowRight } from 'lucide-react';

interface ServiceCardProps {
  indexLabel: string;
  title: string;
  description: string;
  scopeNote: string;
  icon: React.ComponentType<{ className?: string }>;
  actionLabel?: string;
  onAction?: () => void;
  featured?: boolean;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  indexLabel,
  title,
  description,
  scopeNote,
  icon: Icon,
  actionLabel,
  onAction,
  featured = false,
}) => {
  return (
    <div
      className={`rounded-sm border border-[#DCD8CF] bg-white flex flex-col justify-between interactive-surface hover:border-[#0F3D5E] ${
        featured ? 'md:col-span-2 bg-[#FAF9F5]' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-[#ECE8DF] px-5 py-3 bg-[#F6F5F1]/60">
          <span className="text-xs font-mono font-semibold text-[#0F3D5E]">{indexLabel}</span>
          <Icon className="h-4 w-4 text-[#14181F] shrink-0" />
        </div>

        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="text-lg font-bold tracking-tight text-[#14181F]">{title}</h3>
          <p className="text-sm text-[#4E5663] leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="border-t border-[#ECE8DF] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 text-xs">
        <span className="font-mono text-[#525B68]">{scopeNote}</span>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0F3D5E] hover:text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {actionLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
