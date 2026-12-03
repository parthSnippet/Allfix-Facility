import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { PrimaryButton } from '../ui/Button';

const PUBLIC_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/services', label: 'Services' },
  { path: '/about', label: 'About Us' },
  { path: '/contact', label: 'Contact' },
];

export const PublicNavbar: React.FC = () => {
  const { currentPath, navigate, currentUser } = useAllfix();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const portalTarget = currentUser ? `/portal/${currentUser.role}` : '/login';
  const portalLabel = currentUser ? 'Open Workspace' : 'Portal Login';

  return (
    <header className="sticky top-0 z-40 border-t-[3px] border-t-[#0F3D5E] border-b border-[#DCD8CF] bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="text-left text-lg font-display font-bold tracking-tight text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Allfix Facility
        </button>

        {/* Zone 2: Clean Single-Line Text Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#525B68]">
          {PUBLIC_LINKS.map((link) => {
            const active = currentPath === link.path;
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNav(link.path)}
                className={`whitespace-nowrap shrink-0 pb-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#14181F] font-semibold border-b-2 border-[#0F3D5E]'
                    : 'hover:text-[#14181F]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Balanced Primary Portal Login CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:block">
            <PrimaryButton size="sm" onClick={() => handleNav(portalTarget)}>
              {portalLabel}
            </PrimaryButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-sm border border-[#C9C4B8] text-[#14181F] hover:bg-[#EFECE5] cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DCD8CF] bg-[#FAF9F5] px-4 py-4 space-y-1.5">
          {PUBLIC_LINKS.map((link) => (
            <button
              key={link.path}
              type="button"
              onClick={() => handleNav(link.path)}
              className={`block w-full text-left rounded-sm px-3 py-2.5 text-sm font-medium cursor-pointer ${
                currentPath === link.path
                  ? 'bg-[#0F3D5E] text-white font-semibold'
                  : 'text-[#14181F] hover:bg-[#EFECE5]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2.5 border-t border-[#DCD8CF]">
            <PrimaryButton className="w-full" onClick={() => handleNav(portalTarget)}>
              {portalLabel}
            </PrimaryButton>
          </div>
        </div>
      )}
    </header>
  );
};
