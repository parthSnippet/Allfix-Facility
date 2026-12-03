import React from 'react';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  as?: 'h1' | 'h2';
  align?: 'left' | 'center';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  subtitle,
  as = 'h2',
  align = 'left',
}) => {
  const HeadingTag = as;
  const alignClass = align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl';

  return (
    <div className={alignClass}>
      {kicker && (
        <div
          className={`flex items-center gap-2.5 text-xs font-mono font-semibold text-[#0F3D5E] mb-2.5 ${
            align === 'center' ? 'justify-center' : ''
          }`}
        >
          <span className="h-px w-5 bg-[#0F3D5E]" aria-hidden="true" />
          <span>{kicker}</span>
        </div>
      )}
      <HeadingTag
        className={`font-bold tracking-tight text-[#14181F] ${
          as === 'h1' ? 'text-3xl sm:text-4xl lg:text-[42px] leading-[1.1]' : 'text-2xl sm:text-3xl leading-[1.18]'
        }`}
      >
        {title}
      </HeadingTag>
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-[#4E5663] leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
};
