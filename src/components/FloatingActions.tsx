import React from 'react';
import { MessageCircle, PhoneCall } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';

export const FloatingActions: React.FC = () => {
  const { currentPath, data } = usePortal();
  if (currentPath.startsWith('/admin')) return null;

  const phone = (data?.settings?.phone_primary || '+91 9918301402').replace(/\s+/g, '');
  const whatsapp = data?.settings?.whatsapp_number || '919918301402';

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 flex items-center gap-2">
      <a
        href={`tel:${phone}`}
        aria-label="Call CAS Admission Office"
        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2.5 rounded-full bg-[#102A43] text-white text-xs font-semibold shadow-lg hover:bg-[#1a3e60] transition-colors"
      >
        <PhoneCall className="w-4 h-4 text-[#F4B942]" />
        <span className="hidden sm:inline">Call Admissions</span>
      </a>
      <a
        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
          'Hello CAS Azamgarh Admission Team, I would like information about admissions for 2027-28.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp CAS Admission Team"
        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2.5 rounded-full bg-[#15803d] text-white text-xs font-semibold shadow-lg hover:bg-[#166534] transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
};
