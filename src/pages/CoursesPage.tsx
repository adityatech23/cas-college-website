import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock, GraduationCap, Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';

export const CoursesPage: React.FC = () => {
  const { data, navigate } = usePortal();
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    if (cat) setSelectedCat(cat);
  }, []);

  const categories = data?.categories || [];
  const courses = data?.courses || [];

  const filtered = courses.filter((c) => {
    const matchesCat = selectedCat === 'all' || c.categorySlug === selectedCat;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.shortDescription.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-[#F4F7FB] min-h-screen">
      <section className="bg-[#102A43] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold tracking-wider text-[#F4B942] uppercase">
            Academic Programmes
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl mt-1">
            Courses Offered at CAS Azamgarh
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
            Browse Undergraduate, Postgraduate, Diploma, and Certificate programmes across IT,
            Management, Commerce, Arts, and NIELIT-related tracks.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-1.5 p-1 bg-white rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setSelectedCat('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                selectedCat === 'all'
                  ? 'bg-[#102A43] text-white'
                  : 'text-slate-600 hover:text-[#102A43]'
              }`}
            >
              All ({courses.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.slug)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                  selectedCat === cat.slug
                    ? 'bg-[#102A43] text-white'
                    : 'text-slate-600 hover:text-[#102A43]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter courses..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white rounded-lg border border-slate-200 focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between hover:border-[#2563EB] transition-colors"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-[#2563EB] uppercase">
                    {course.categorySlug}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {course.duration}
                  </span>
                </div>
                <h2 className="font-display font-bold text-lg text-[#102A43]">{course.name}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {course.shortDescription}
                </p>
                {course.verificationNote && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3">
                    {course.verificationNote}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/courses/${course.slug}`)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#102A43] hover:text-[#2563EB] cursor-pointer"
                >
                  Course Details
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/admission-enquiry', { coursePreselect: course.name })
                  }
                  className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer"
                >
                  Apply Now
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 p-5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <GraduationCap className="w-6 h-6 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-[#102A43]">
                Need guidance selecting the right programme?
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Contact the CAS Admission Office (+91 9918301402 / +91 9336859448) for updated
                eligibility, affiliation, and fee information.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admission-enquiry')}
            className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            Submit Admission Enquiry
          </button>
        </div>
      </div>
    </div>
  );
};
