import React from 'react';

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export const PageLayout: React.FC<PageLayoutProps> = ({ children, className = '' }) => {
  return (
    <div className={`mx-auto w-full max-w-[1440px] px-4 sm:px-6 ${className}`}>
      {children}
    </div>
  );
};
