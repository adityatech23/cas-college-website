import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Bell, Search, Users, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, data, navigate } = usePortal();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!data || !q) return { courses: [], faculty: [], notices: [] };
    return {
      courses: data.courses
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.code.toLowerCase().includes(q) ||
            c.categorySlug.toLowerCase().includes(q)
        )
        .slice(0, 5),
      faculty: data.faculty
        .filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.designation.toLowerCase().includes(q) ||
            f.qualificationSummary.toLowerCase().includes(q)
        )
        .slice(0, 4),
      notices: data.activeNotices
        .filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.categoryName.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [data, query]);

  if (!searchOpen) return null;

  const go = (path: string) => {
    setSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses (BCA, MCA, MBA, O Level, CCC), faculty, or notices..."
            className="w-full text-sm text-[#263238] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
          {!query.trim() && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">Quick Destinations</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: 'Online Admission Enquiry', path: '/admission-enquiry' },
                  { label: 'BCA Programme', path: '/courses/bca' },
                  { label: 'MBA Programme', path: '/courses/mba' },
                  { label: 'O Level & CCC', path: '/courses?cat=certificate' },
                  { label: 'Scholarships', path: '/scholarships' },
                  { label: 'Faculty Directory', path: '/faculty' },
                ].map((qLink) => (
                  <button
                    key={qLink.path}
                    type="button"
                    onClick={() => go(qLink.path)}
                    className="text-left px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-[#102A43] hover:border-[#2563EB] hover:bg-[#F4F7FB] transition-colors cursor-pointer"
                  >
                    {qLink.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() &&
            results.courses.length === 0 &&
            results.faculty.length === 0 &&
            results.notices.length === 0 && (
              <p className="text-sm text-slate-500 py-6 text-center">
                No matching programmes, faculty profiles, or announcements found for &ldquo;{query}&rdquo;.
              </p>
            )}

          {results.courses.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Academic Programmes
              </p>
              <div className="space-y-1">
                {results.courses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(`/courses/${c.slug}`)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#F4F7FB] text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#102A43]">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.duration}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.faculty.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Faculty
              </p>
              <div className="space-y-1">
                {results.faculty.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => go('/faculty')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#F4F7FB] text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#102A43]">{f.name}</p>
                      <p className="text-xs text-slate-500">
                        {f.designation} · {f.experienceLabel}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.notices.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" /> Notices & Updates
              </p>
              <div className="space-y-1">
                {results.notices.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => go('/student-corner')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#F4F7FB] text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#102A43]">{n.title}</p>
                      <p className="text-xs text-slate-500">
                        {n.categoryName} · {n.publishDate}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
