import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BootstrapData } from '../types.ts';

interface PortalContextValue {
  currentPath: string;
  navigate: (path: string, options?: { coursePreselect?: string }) => void;
  preselectedCourse: string;
  setPreselectedCourse: (name: string) => void;
  data: BootstrapData | null;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  callbackModalOpen: boolean;
  setCallbackModalOpen: (open: boolean) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [preselectedCourse, setPreselectedCourse] = useState<string>('');
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Failed to load college data');
      const json = (await res.json()) as BootstrapData;
      setData(json);
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to CAS server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update SEO document title and meta description on navigation
  useEffect(() => {
    const baseTitle = 'College of Advance Studies (CAS), Azamgarh';
    let title = `${baseTitle} – IT & Management College`;
    let desc =
      'Explore BCA, BBA, MCA, MBA, PGDCA, DCA, O Level & CCC programmes at College of Advance Studies, Azamgarh.';

    if (currentPath.startsWith('/courses/') && data) {
      const slug = currentPath.replace('/courses/', '');
      const found = data.courses.find((c) => c.slug === slug);
      if (found) {
        title = `${found.name} | CAS Azamgarh`;
        desc = found.shortDescription;
      }
    } else if (currentPath === '/admission-enquiry' || currentPath === '/admissions') {
      title = `Online Admission Enquiry 2027–28 | ${baseTitle}`;
      desc = 'Apply online for IT, Management, Commerce, Arts & Computer programmes at CAS Azamgarh.';
    } else if (currentPath === '/admin') {
      title = `CAS – College Management Administration`;
    } else if (currentPath === '/faculty') {
      title = `Faculty & Academic Team | ${baseTitle}`;
    } else if (currentPath === '/scholarships') {
      title = `Scholarships & Student Support | ${baseTitle}`;
    } else if (currentPath === '/contact') {
      title = `Contact Us & Campus Map | ${baseTitle}`;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [currentPath, data]);

  const navigate = useCallback(
    (path: string, options?: { coursePreselect?: string }) => {
      if (options?.coursePreselect) {
        setPreselectedCourse(options.coursePreselect);
      }
      if (path !== currentPath) {
        window.history.pushState({}, '', path);
        setCurrentPath(path);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentPath]
  );

  return (
    <PortalContext.Provider
      value={{
        currentPath,
        navigate,
        preselectedCourse,
        setPreselectedCourse,
        data,
        loading,
        error,
        refreshData,
        searchOpen,
        setSearchOpen,
        callbackModalOpen,
        setCallbackModalOpen,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
