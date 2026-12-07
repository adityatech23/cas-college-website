import React from 'react';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { CasCrest } from './CasCrest.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';

export const Footer: React.FC = () => {
  const { navigate, data } = usePortal();
  const settings = data?.settings || {};
  const year = new Date().getFullYear();

  const address =
    settings.address ||
    'In Front of Krishi Mandi, Basdev Nagar, Nibi (Belaisa), Post-Palhani, District Azamgarh, Uttar Pradesh, India – 276001';
  const phone1 = settings.phone_primary || '+91 9918301402';
  const phone2 = settings.phone_secondary || '+91 9336859448';
  const email = settings.email || 'cas.azm@gmail.com';

  return (
    <footer className="bg-[#102A43] text-slate-200 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Institutional Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <CasCrest className="w-10 h-10 shrink-0" />
            <div>
              <h3 className="font-display font-bold text-white text-base leading-snug">
                College of Advance Studies
              </h3>
              <p className="text-xs text-[#F4B942]">An IT & Management College, Azamgarh</p>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            A Unit of Futuristic Foundation of Advance Studies and Research. ISO 9001:2015
            Certified (Certificate No. SMS/QMS/D19/1874).
          </p>
          <a
            href="https://casazamgarh.org.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#F4B942] transition-colors"
          >
            Official Website: casazamgarh.org.in
            <ExternalLink className="w-3 h-3" />
          </a>
          <div className="pt-1">
            <PWAInstallButton variant="footer" />
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-display font-semibold text-white text-sm mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {[
              { label: 'About CAS', path: '/about' },
              { label: 'Vision & Mission', path: '/vision-mission' },
              { label: 'Faculty Profiles', path: '/faculty' },
              { label: 'Campus & Facilities', path: '/campus' },
              { label: 'Placements & Career Cell', path: '/placements' },
              { label: 'Student Corner & Notices', path: '/student-corner' },
              { label: 'Campus Gallery', path: '/gallery' },
              { label: 'Admin Portal', path: '/admin' },
            ].map((item) => (
              <li key={item.path}>
                <button
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="hover:text-[#F4B942] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Academic & Admission Links */}
        <div>
          <h4 className="font-display font-semibold text-white text-sm mb-4">
            Academics & Admissions
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {[
              { label: 'Undergraduate (BCA, BBA, BA, B.Com)', path: '/courses?cat=undergraduate' },
              { label: 'Postgraduate (MCA, MBA, MA, M.Com, M.Sc.)', path: '/courses?cat=postgraduate' },
              { label: 'Diploma (DCA, PGDCA)', path: '/courses?cat=diploma' },
              { label: 'Certificate (CCC, CCA, ECC, MOA, O Level)', path: '/courses?cat=certificate' },
              { label: 'Online Admission Enquiry 2027–28', path: '/admission-enquiry' },
              { label: 'Scholarships & Support', path: '/scholarships' },
              { label: 'Admission Overview', path: '/admissions' },
            ].map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="hover:text-[#F4B942] transition-colors text-left cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <h4 className="font-display font-semibold text-white text-sm">Campus Address</h4>
          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F4B942] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{address}</span>
            </div>
            <div className="flex items-center gap-2.5 tabular-nums">
              <Phone className="w-4 h-4 text-[#F4B942] shrink-0" />
              <div className="flex flex-wrap gap-x-2">
                <a href={`tel:${phone1.replace(/\s+/g, '')}`} className="hover:text-white">
                  {phone1}
                </a>
                <span>/</span>
                <a href={`tel:${phone2.replace(/\s+/g, '')}`} className="hover:text-white">
                  {phone2}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#F4B942] shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-white">
                {email}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#0b1f33]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {year} College of Advance Studies (CAS), Azamgarh. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('/privacy-policy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms-and-conditions')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
