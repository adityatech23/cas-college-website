import React, { useState } from 'react';
import {
  ChevronDown,
  Mail,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { CasCrest } from './CasCrest.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface NavDropdownItem {
  label: string;
  path: string;
}

const NAV_GROUPS: {
  id: string;
  label: string;
  path?: string;
  items?: NavDropdownItem[];
}[] = [
  { id: 'home', label: 'Home', path: '/' },
  {
    id: 'about',
    label: 'About CAS',
    items: [
      { label: 'About Us', path: '/about' },
      { label: 'Vision & Mission', path: '/vision-mission' },
      { label: 'Management & Trust', path: '/about#management' },
      { label: 'Institutional Profile', path: '/institutional-profile' },
      { label: 'Accreditation & Affiliations', path: '/institutional-profile#accreditation' },
    ],
  },
  {
    id: 'academics',
    label: 'Academics',
    items: [
      { label: 'All Academic Programmes', path: '/courses' },
      { label: 'Undergraduate (BCA, BBA, BA, B.Com)', path: '/courses?cat=undergraduate' },
      { label: 'Postgraduate (MCA, MBA, MA, M.Com, M.Sc.)', path: '/courses?cat=postgraduate' },
      { label: 'Diploma (DCA, PGDCA)', path: '/courses?cat=diploma' },
      { label: 'Certificate (CCC, CCA, ECC, MOA, O Level)', path: '/courses?cat=certificate' },
    ],
  },
  {
    id: 'admissions',
    label: 'Admissions',
    items: [
      { label: 'Admission Overview', path: '/admissions' },
      { label: 'Admission Process & Eligibility', path: '/admissions#process' },
      { label: 'Online Admission Enquiry (2027–28)', path: '/admission-enquiry' },
      { label: 'Fee Information', path: '/admissions#fees' },
      { label: 'Scholarships & Support', path: '/scholarships' },
      { label: 'Track Enquiry Status', path: '/admission-enquiry#track' },
    ],
  },
  {
    id: 'campus',
    label: 'Campus',
    items: [
      { label: 'Faculty Directory', path: '/faculty' },
      { label: 'Campus & Infrastructure', path: '/campus' },
      { label: 'Computer Laboratories', path: '/campus#labs' },
      { label: 'Library & Hostel', path: '/campus#library' },
      { label: 'Placements & Career Cell', path: '/placements' },
      { label: 'Student Corner & Notices', path: '/student-corner' },
      { label: 'Campus Gallery', path: '/gallery' },
      { label: 'Contact Us', path: '/contact' },
    ],
  },
];

export const Navbar: React.FC = () => {
  const { currentPath, navigate, data, setSearchOpen } = usePortal();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const settings = data?.settings || {};
  const phone1 = settings.phone_primary || '+91 9918301402';
  const phone2 = settings.phone_secondary || '+91 9336859448';
  const email = settings.email || 'cas.azm@gmail.com';
  const iso = settings.iso_certification || 'ISO 9001:2015 Certified · Certificate No. SMS/QMS/D19/1874';

  const handleNav = (path: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    const [base, hash] = path.split('#');
    const [pathname] = base.split('?');
    navigate(base || '/');
    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (pathname === currentPath && !base.includes('?')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Section 1: Non-sticky Top Information Bar */}
      <div className="bg-[#102A43] text-slate-200 text-xs border-b border-white/10 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F4B942] shrink-0" />
            <span className="truncate">{iso}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={`tel:${phone1.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-[#F4B942] transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3 h-3 text-[#F4B942]" />
              {phone1}
            </a>
            <span className="hidden sm:inline text-slate-500" aria-hidden="true">|</span>
            <a
              href={`tel:${phone2.replace(/\s+/g, '')}`}
              className="hidden sm:inline-flex items-center gap-1 hover:text-[#F4B942] transition-colors tabular-nums whitespace-nowrap"
            >
              {phone2}
            </a>
            <span className="hidden md:inline text-slate-500" aria-hidden="true">|</span>
            <a
              href={`mailto:${email}`}
              className="hidden md:inline-flex items-center gap-1.5 hover:text-[#F4B942] transition-colors whitespace-nowrap"
            >
              <Mail className="w-3 h-3 text-[#F4B942]" />
              {email}
            </a>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNav('/student-corner')}
              className="hover:text-[#F4B942] transition-colors whitespace-nowrap cursor-pointer"
            >
              Student Corner
            </button>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="text-[#F4B942] hover:underline font-medium whitespace-nowrap cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>

      {/* Section 2: Sticky Main Header (3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Single-line Brand Mark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2 sm:gap-3 text-left min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-lg"
          >
            <CasCrest className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <span className="font-display font-bold text-[15px] sm:text-lg tracking-tight text-[#102A43] truncate">
              College of Advance Studies
            </span>
          </button>

          {/* Zone 2: 5 concise single-line nav links with dropdown menus */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#263238]">
            {NAV_GROUPS.map((group) => {
              const isActive =
                group.path === currentPath ||
                group.items?.some((i) => i.path.split('#')[0].split('?')[0] === currentPath);
              if (group.path) {
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => handleNav(group.path!)}
                    className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                      isActive
                        ? 'border-[#2563EB] text-[#102A43] font-semibold'
                        : 'border-transparent hover:text-[#2563EB]'
                    }`}
                  >
                    {group.label}
                  </button>
                );
              }
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(group.id)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown(openDropdown === group.id ? null : group.id)
                    }
                    className={`py-2 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                      isActive
                        ? 'border-[#2563EB] text-[#102A43] font-semibold'
                        : 'border-transparent hover:text-[#2563EB]'
                    }`}
                    aria-expanded={openDropdown === group.id}
                  >
                    {group.label}
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  {openDropdown === group.id && group.items && (
                    <div className="absolute left-0 top-full pt-1 w-72 z-50">
                      <div className="bg-white rounded-xl border border-slate-200 shadow-lg py-2">
                        {group.items.map((item) => (
                          <button
                            key={item.path + item.label}
                            type="button"
                            onClick={() => handleNav(item.path)}
                            className="w-full text-left px-4 py-2 text-sm text-[#263238] hover:bg-[#F4F7FB] hover:text-[#2563EB] transition-colors cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Search + Install App + Primary CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search courses, faculty, and notices"
              className="p-2.5 rounded-lg text-slate-600 hover:text-[#102A43] hover:bg-[#F4F7FB] transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNav('/admission-enquiry')}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              APPLY FOR ADMISSION
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2.5 rounded-lg text-[#102A43] hover:bg-[#F4F7FB] cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 py-4 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-4">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleNav('/admission-enquiry')}
                className="w-full py-3 px-4 rounded-lg bg-[#2563EB] text-white text-sm font-semibold text-center"
              >
                APPLY FOR ADMISSION
              </button>
              <PWAInstallButton variant="drawer" />
            </div>
            {NAV_GROUPS.map((group) => (
              <div key={group.id} className="border-b border-slate-100 pb-3">
                {group.path ? (
                  <button
                    type="button"
                    onClick={() => handleNav(group.path!)}
                    className="font-semibold text-[#102A43] text-sm py-1.5 block w-full text-left"
                  >
                    {group.label}
                  </button>
                ) : (
                  <>
                    <p className="font-semibold text-[#102A43] text-sm mb-1.5">{group.label}</p>
                    <div className="grid grid-cols-1 gap-1 pl-2">
                      {group.items?.map((item) => (
                        <button
                          key={item.path + item.label}
                          type="button"
                          onClick={() => handleNav(item.path)}
                          className="text-left py-2 text-sm text-slate-600 hover:text-[#2563EB]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </header>
    </>
  );
};
