/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { LoginView } from './components/LoginView';
import { PortalShell } from './components/PortalShell';
import { AdminPortal } from './components/admin/AdminPortal';
import { ClientPortal } from './components/client/ClientPortal';
import { PartnerPortal } from './components/partner/PartnerPortal';
import { AboutPage } from './components/public/AboutPage';
import { ContactPage } from './components/public/ContactPage';
import { HomePage } from './components/public/HomePage';
import { PublicFooter } from './components/public/PublicFooter';
import { PublicNavbar } from './components/public/PublicNavbar';
import { ServicesPage } from './components/public/ServicesPage';
import { SocietyPortal } from './components/society/SocietyPortal';
import { StaffPortal } from './components/staff/StaffPortal';
import { VendorPortal } from './components/vendor/VendorPortal';
import { AllfixProvider, useAllfix } from './context/AllfixContext';

const PublicShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toastMessage } = useAllfix();

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#14181F] flex flex-col">
      <PublicNavbar />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-sm border border-[#2C3440] bg-[#14181F] px-4 py-3 text-sm text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <PublicFooter />
    </div>
  );
};

const ApplicationRouter: React.FC = () => {
  const { currentPath, currentUser } = useAllfix();

  // Guarded Role Portals: /portal/<role>
  if (currentPath.startsWith('/portal')) {
    if (!currentUser) {
      return (
        <PublicShell>
          <LoginView />
        </PublicShell>
      );
    }

    return (
      <PortalShell>
        {currentUser.role === 'admin' && <AdminPortal />}
        {currentUser.role === 'staff' && <StaffPortal />}
        {currentUser.role === 'client' && <ClientPortal />}
        {currentUser.role === 'partner' && <PartnerPortal />}
        {currentUser.role === 'vendor' && <VendorPortal />}
        {currentUser.role === 'society' && <SocietyPortal />}
      </PortalShell>
    );
  }

  // Public Pages (no authentication required)
  if (currentPath === '/services') {
    return (
      <PublicShell>
        <ServicesPage />
      </PublicShell>
    );
  }

  if (currentPath === '/about') {
    return (
      <PublicShell>
        <AboutPage />
      </PublicShell>
    );
  }

  if (currentPath === '/contact') {
    return (
      <PublicShell>
        <ContactPage />
      </PublicShell>
    );
  }

  if (currentPath === '/login') {
    if (currentUser) {
      return (
        <PortalShell>
          {currentUser.role === 'admin' && <AdminPortal />}
          {currentUser.role === 'staff' && <StaffPortal />}
          {currentUser.role === 'client' && <ClientPortal />}
          {currentUser.role === 'partner' && <PartnerPortal />}
          {currentUser.role === 'vendor' && <VendorPortal />}
          {currentUser.role === 'society' && <SocietyPortal />}
        </PortalShell>
      );
    }
    return (
      <PublicShell>
        <LoginView />
      </PublicShell>
    );
  }

  // Default Homepage at '/'
  return (
    <PublicShell>
      <HomePage />
    </PublicShell>
  );
};

export default function App() {
  return (
    <AllfixProvider>
      <ApplicationRouter />
    </AllfixProvider>
  );
}
