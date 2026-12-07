import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  HelpCircle,
  IndianRupee,
  Info,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { Course } from '../types.ts';

export const CourseDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { data, navigate } = usePortal();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = data?.courses.find((c) => c.slug === slug);
    if (cached) {
      setCourse(cached);
      setLoading(false);
      return;
    }
    fetch(`/api/public/courses/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => setCourse(c))
      .finally(() => setLoading(false));
  }, [slug, data]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="h-8 w-64 bg-slate-200 animate-pulse rounded mb-4" />
        <div className="h-40 bg-slate-100 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-[#102A43]">Programme Not Found</h1>
        <p className="text-sm text-slate-600">
          The requested academic programme could not be located.
        </p>
        <button
          type="button"
          onClick={() => navigate('/courses')}
          className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-sm font-semibold cursor-pointer"
        >
          Browse All Courses
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <section className="bg-[#102A43] text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#F4B942] mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Academic Programmes
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#F4B942] font-medium mb-2">
            <span className="uppercase">{course.categorySlug}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Duration: {course.duration}</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
            {course.name}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 mt-3 max-w-3xl leading-relaxed">
            {course.shortDescription}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/admission-enquiry', { coursePreselect: course.name })}
              className="px-6 py-2.5 rounded-lg bg-[#F4B942] hover:bg-[#e5aa31] text-[#102A43] text-sm font-bold cursor-pointer"
            >
              Apply for {course.code}
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium cursor-pointer"
            >
              Contact Admission Office
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* 1 & 2: Course Introduction & Programme Overview */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-[#102A43]">Programme Overview</h2>
            <p className="text-sm text-[#263238] leading-relaxed">{course.overview}</p>
            {course.verificationNote && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{course.verificationNote}</span>
              </div>
            )}
          </div>

          {/* 5: Admission Process */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-[#102A43]">Admission Process</h2>
            <p className="text-sm text-[#263238] leading-relaxed">{course.admissionProcess}</p>
          </div>

          {/* 6: Course Curriculum */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-[#102A43] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#2563EB]" />
              Course Curriculum Outline
            </h2>
            {course.curriculum.length > 0 ? (
              <ul className="space-y-2.5 pt-1">
                {course.curriculum.map((mod, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#263238]">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">
                Contact the Admission Office for updated details regarding syllabus and subjects.
              </p>
            )}
          </div>

          {/* 7: Career Opportunities */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-[#102A43] flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#2563EB]" />
              Career Opportunities
            </h2>
            {course.careerOpportunities.length > 0 ? (
              <ul className="space-y-2 pt-1">
                {course.careerOpportunities.map((role, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#263238]">
                    <span className="text-[#2563EB] font-bold">·</span>
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">
                Contact the Admission Office for updated details.
              </p>
            )}
          </div>

          {/* 9: FAQs */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#102A43] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#2563EB]" />
              Frequently Asked Questions
            </h2>
            {course.faqs.length > 0 ? (
              <div className="space-y-4">
                {course.faqs.map((faq, idx) => (
                  <div key={idx} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <p className="font-semibold text-sm text-[#102A43]">{faq.q}</p>
                    <p className="text-sm text-slate-600 mt-1">{faq.a}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                Contact the Admission Office (+91 9918301402) for updated details and counselling.
              </p>
            )}
          </div>
        </div>

        {/* Right Sidebar: Key Programme Facts & CTA */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 sticky top-24">
            <h3 className="font-display font-bold text-base text-[#102A43]">Programme Summary</h3>
            <div className="space-y-3 text-sm divide-y divide-slate-100">
              <div className="pt-1 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Duration</p>
                  <p className="font-semibold text-[#102A43] tabular-nums">{course.duration}</p>
                </div>
              </div>
              <div className="pt-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Eligibility</p>
                  <p className="text-xs text-[#263238] leading-relaxed">{course.eligibility}</p>
                </div>
              </div>
              <div className="pt-3 flex items-start gap-2.5">
                <IndianRupee className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Fee Information</p>
                  <p className="text-xs text-[#263238] leading-relaxed">{course.feeInfo}</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/admission-enquiry', { coursePreselect: course.name })}
              className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold cursor-pointer"
            >
              Submit Admission Enquiry
            </button>
            <button
              type="button"
              onClick={() => navigate('/scholarships')}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-200 hover:border-[#2563EB] text-[#102A43] text-xs font-semibold cursor-pointer"
            >
              Check Scholarship Provisions
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
