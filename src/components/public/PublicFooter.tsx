import React from 'react';
import { useAllfix } from '../../context/AllfixContext';

export const PublicFooter: React.FC = () => {
  const { navigate, currentUser } = useAllfix();

  return (
    <footer className="border-t border-[#2C3440] bg-[#14181F] text-[#E6E4DE]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-2.5">
            <div className="text-base font-display font-bold text-white">Allfix Facility</div>
            <p className="text-xs text-[#A3AAB5] max-w-md leading-relaxed">
              Integrated facility management, security operations, technical maintenance, and housing society management from Mota Varachha, Surat.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-mono font-semibold text-white">Explore</div>
            <ul className="space-y-2 text-xs text-[#A3AAB5]">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-white cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/services')} className="hover:text-white cursor-pointer">
                  Services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-white cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-white cursor-pointer">
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate(currentUser ? `/portal/${currentUser.role}` : '/login')}
                  className="hover:text-white cursor-pointer"
                >
                  Portal Login
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs text-[#A3AAB5]">
            <div className="font-mono font-semibold text-white">Headquarters</div>
            <div>Mota Varachha, Surat, Gujarat</div>
            <div className="font-mono tabular-nums text-white">+91 90817 67681</div>
            <div>hello.allfix@gmail.com</div>
            <div>allfixfacility.com</div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#2A303A] pt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8C94A1]">
          <span>Allfix Facility · Gaurang Patel</span>
          <span className="font-mono">Surat, Gujarat</span>
        </div>
      </div>
    </footer>
  );
};
