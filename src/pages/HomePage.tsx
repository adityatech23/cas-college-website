import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  GraduationCap,
  HeartHandshake,
  Laptop,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { CampusMap } from '../components/CampusMap.tsx';

const HERO_SLIDES = [
  {
    image: '/src/assets/images/cas_campus_hero_1796632275633.jpg',
    alt: 'College of Advance Studies campus building in Azamgarh',
    kicker: 'College of Advance Studies (CAS) · Azamgarh, Uttar Pradesh',
  },
  {
    image: '/src/assets/images/cas_computer_lab_1796632276310.jpg',
    alt: 'Students practicing programming in CAS computer laboratory',
    kicker: 'Practical Computer Laboratories · IT, NIELIT & Management Programmes',
  },
  {
    image: '/src/assets/images/cas_library_hall_1796632276603.jpg',
    alt: 'Academic library reading hall with over 2,000 books',
    kicker: 'Central Academic Library · Over 2,000 Reference & Course Books',
  },
];

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Mr\.|Ms\.|Miss|Dr\.|Mrs\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

export const HomePage: React.FC = () => {
  const { data, navigate, setCallbackModalOpen } = usePortal();
  const [slideIdx, setSlideIdx] = useState(0);
  const [courseFilter, setCourseFilter] = useState('all');
  const [noticeFilter, setNoticeFilter] = useState('All');
  const [noticeTab, setNoticeTab] = useState<'active' | 'archive'>('active');

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const settings = data?.settings || {};
  const courses = data?.courses || [];
  const categories = data?.categories || [];
  const facultyList = data?.faculty || [];
  const activeNotices = data?.activeNotices || [];
  const archivedNotices = data?.archivedNotices || [];
  const testimonials = data?.testimonials || [];
  const scholarships = data?.scholarships || [];
  const placements = data?.placements || [];

  const filteredCourses =
    courseFilter === 'all'
      ? courses.slice(0, 8)
      : courses.filter((c) => c.categorySlug === courseFilter);

  const displayedNotices = (noticeTab === 'active' ? activeNotices : archivedNotices).filter(
    (n) => noticeFilter === 'All' || n.categoryName === noticeFilter
  );

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactSent(false);
    setContactBusy(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Failed to send message');
      setContactSent(true);
      setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err: any) {
      setContactError(err?.message || 'Unable to send message');
    } finally {
      setContactBusy(false);
    }
  };

  const whatsapp = settings.whatsapp_number || '919918301402';
  const address =
    settings.address ||
    'In Front of Krishi Mandi, Basdev Nagar, Nibi (Belaisa), Post-Palhani, District Azamgarh, Uttar Pradesh – 276001';
  const phone1 = settings.phone_primary || '+91 9918301402';
  const phone2 = settings.phone_secondary || '+91 9336859448';
  const email = settings.email || 'cas.azm@gmail.com';

  return (
    <div>
      {/* SECTION 3: HERO BANNER SLIDER */}
      <section className="relative bg-[#102A43] text-white overflow-hidden">
        <div className="relative min-h-[430px] sm:min-h-[540px] lg:min-h-[600px] flex items-center">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.image}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === slideIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#102A43]/95 via-[#102A43]/80 to-[#102A43]/35" />
            </div>
          ))}

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20 w-full">
            <div className="max-w-2xl space-y-5">
              <p className="text-xs sm:text-sm font-medium text-[#F4B942] tracking-wide">
                {HERO_SLIDES[slideIdx].kicker}
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.12]"
                style={{ fontSize: 'clamp(2.15rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                {settings.hero_headline ||
                  'Build Your Future With Knowledge, Skills & Opportunities.'}
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {settings.hero_subtext ||
                  'Explore career-oriented programmes in Information Technology, Management, Commerce, Arts and Computer Education at College of Advance Studies, Azamgarh.'}
              </p>
              <p className="text-xs text-slate-300 italic">
                &ldquo;
                {settings.tagline ||
                  'Empowering Students Through Quality Education, Innovation & Career Development.'}
                &rdquo;
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/admission-enquiry')}
                  className="px-6 py-3 rounded-lg bg-[#F4B942] hover:bg-[#e5aa31] text-[#102A43] text-sm font-bold text-center whitespace-nowrap transition-colors cursor-pointer"
                >
                  Apply for Admission
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/courses')}
                  className="px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold text-center whitespace-nowrap transition-colors cursor-pointer"
                >
                  Explore Our Courses
                </button>
                <button
                  type="button"
                  onClick={() => setCallbackModalOpen(true)}
                  className="px-5 py-3 rounded-lg text-slate-100 hover:text-[#F4B942] text-sm font-medium inline-flex items-center justify-center sm:justify-start gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                >
                  Contact Admission Team
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Slider Controls */}
            <div className="mt-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-8 bg-[#F4B942]' : 'w-3 bg-white/40 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous hero slide"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next hero slide"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: INSTITUTIONAL HIGHLIGHTS (Verified factual highlights only) */}
      <section className="bg-[#F4F7FB] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { value: `${courses.length || 16}`, label: 'Academic Programmes' },
              { value: 'IT & Mgmt', label: 'Core Specialisation' },
              { value: 'NIELIT', label: 'CCC & O Level Tracks' },
              { value: `${facultyList.length || 9}`, label: 'Faculty & Instructors' },
              { value: '2,000+', label: 'Library Books Listed' },
              { value: 'ISO 9001', label: 'QMS Certified (2015)' },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl border border-slate-200 px-4 py-4"
              >
                <p className="font-display font-bold text-xl text-[#102A43] tabular-nums">
                  {item.value}
                </p>
                <p className="text-xs text-slate-600 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: ABOUT COLLEGE OF ADVANCE STUDIES */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
              About College of Advance Studies
            </p>
            <h2
              className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              A Unit of Futuristic Foundation of Advance Studies and Research
            </h2>
            <p className="text-sm sm:text-base text-[#263238] leading-relaxed">
              {settings.about_intro ||
                'College of Advance Studies (CAS), established under the trust Futuristic Foundation of Advance Studies and Research, is an IT and Management College located in Azamgarh, Uttar Pradesh.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#F4F7FB] border border-slate-200">
                <h3 className="font-display font-semibold text-sm text-[#102A43] mb-1.5">
                  Our Vision
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {settings.vision_text ||
                    'To nurture skilled, ethical, and career-ready graduates in Azamgarh and eastern Uttar Pradesh through accessible IT, Management, and higher education.'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F7FB] border border-slate-200">
                <h3 className="font-display font-semibold text-sm text-[#102A43] mb-1.5">
                  Our Mission
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {settings.mission_text ||
                    'To deliver structured classroom instruction, practical computer laboratory training, academic mentoring, and inclusive scholarship support.'}
                </p>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#1b3c5d] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Read More About CAS
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/institutional-profile')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 hover:border-[#2563EB] text-[#102A43] text-sm font-medium transition-colors cursor-pointer"
              >
                Institutional Profile
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 relative">
              <img
                src="/src/assets/images/cas_lecture_seminar_1796632276125.jpg"
                alt="Classroom lecture at College of Advance Studies, Azamgarh"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#102A43]/90 via-[#102A43]/55 to-transparent text-white">
                <p className="text-xs font-medium text-[#F4B942]">
                  UG · PG · Diploma · Certificate
                </p>
                <p className="text-sm font-medium mt-0.5">
                  Academic & Career-Oriented Learning in Azamgarh, Uttar Pradesh
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: FEATURED COURSES */}
      <section className="py-16 lg:py-20 bg-[#F4F7FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
                Academic Programmes
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
                Featured Courses at CAS Azamgarh
              </h2>
              <p className="text-xs text-slate-600 mt-1.5">
                Programme list and durations are sourced from the existing CAS website and remain
                subject to institutional verification.
              </p>
            </div>

            {/* Interactive Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setCourseFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  courseFilter === 'all'
                    ? 'bg-[#102A43] text-white'
                    : 'text-slate-600 hover:text-[#102A43]'
                }`}
              >
                Featured
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCourseFilter(cat.slug)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    courseFilter === cat.slug
                      ? 'bg-[#102A43] text-white'
                      : 'text-slate-600 hover:text-[#102A43]'
                  }`}
                >
                  {cat.name.replace(' Programmes', '').replace(' & Professional Courses', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between hover:border-[#2563EB] transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-[#2563EB] capitalize">
                      {course.categorySlug}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{course.duration}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#102A43] leading-snug">
                    {course.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {course.shortDescription}
                  </p>
                  <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
                    Eligibility: {course.eligibility}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/courses/${course.slug}`)}
                    className="text-xs font-semibold text-[#102A43] hover:text-[#2563EB] cursor-pointer whitespace-nowrap"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/admission-enquiry', { coursePreselect: course.name })
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Apply Now
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white border border-slate-300 hover:border-[#2563EB] text-sm font-semibold text-[#102A43] cursor-pointer"
            >
              View All {courses.length} Academic Programmes
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 7: WHY CHOOSE CAS? */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
              Institutional Strengths
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
              Why Choose College of Advance Studies?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Compass,
                title: 'Career-Oriented Education',
                desc: 'Programmes structured around Information Technology, Business Management, Commerce, and Computer Applications.',
              },
              {
                icon: Users,
                title: 'Experienced Faculty',
                desc: 'Dedicated lecturers, IT faculty, and lab instructors supporting students across classroom and practical work.',
              },
              {
                icon: Laptop,
                title: 'Computer Laboratory Facilities',
                desc: 'Hands-on computer lab infrastructure supporting BCA, MCA, PGDCA, DCA, O Level, and CCC coursework.',
              },
              {
                icon: BookOpen,
                title: 'Academic Support',
                desc: 'Central academic library with over 2,000 books and structured faculty guidance.',
              },
              {
                icon: Building2,
                title: 'Practical Learning Environment',
                desc: 'Balanced focus on theory, lab assignments, workshops, and project work.',
              },
              {
                icon: Award,
                title: 'Student Development Activities',
                desc: 'Career counselling, seminars, sports, and inclusive scholarship support schemes.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-xl border border-slate-200 bg-white hover:bg-[#F4F7FB] transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#102A43] text-[#F4B942] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#102A43]">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 8: CAMPUS & INFRASTRUCTURE */}
      <section className="py-16 lg:py-20 bg-[#102A43] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#F4B942] uppercase">
                Campus & Facilities
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
                Campus Infrastructure in Azamgarh
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/campus')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4B942] hover:bg-[#e5aa31] text-[#102A43] text-sm font-bold whitespace-nowrap self-start cursor-pointer"
            >
              Explore Campus
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src="/src/assets/images/cas_computer_lab_1796632276310.jpg"
                  alt="CAS Computer Laboratories"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display font-bold text-base text-white">
                  Computer Laboratories
                </h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Equipped computer lab facilities guided by dedicated Lab Instructors for regular
                  practical sessions.
                </p>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src="/src/assets/images/cas_library_hall_1796632276603.jpg"
                  alt="CAS Central Library"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display font-bold text-base text-white">
                  Central Library (2,000+ Books)
                </h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  {settings.library_note ||
                    'The existing website highlights a library containing more than 2,000 books supporting IT, Management, Commerce, and Arts.'}
                </p>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden bg-white/5 border border-white/10">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src="/src/assets/images/cas_campus_activities_1796632277366.jpg"
                  alt="Sports, Classrooms & Campus Activities"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display font-bold text-base text-white">
                  Classrooms, Hostel & Sports
                </h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Dedicated classrooms, extracurricular sports activities, and hostel facility
                  references (current hostel availability to be verified with CAS Office).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: FACULTY SECTION */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
                Academic Team
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
                Faculty & Instructors
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/faculty')}
              className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View Full Faculty Profiles
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {facultyList.map((member) => (
              <div
                key={member.id}
                className="p-5 rounded-xl border border-slate-200 bg-white hover:border-[#2563EB] transition-colors flex items-start gap-4"
              >
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[#102A43] text-[#F4B942] font-display font-bold text-base flex items-center justify-center shrink-0">
                    {getInitials(member.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[#102A43] truncate">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-[#2563EB] mt-0.5">
                    {member.designation}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5">
                    {member.qualificationSummary} · Experience: {member.experienceLabel}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: PLACEMENT & CAREER DEVELOPMENT */}
      <section className="py-16 lg:py-20 bg-[#F4F7FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
              <img
                src="/src/assets/images/cas_career_workshop_1796632278616.jpg"
                alt="CAS Career Counselling and Placement Guidance"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
              Placements & Career Cell
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43]">
              Career Guidance, Internships & Industry Preparation
            </h2>
            <p className="text-sm sm:text-base text-[#263238] leading-relaxed">
              CAS supports student career readiness through counselling sessions, interview
              preparation, internship orientation, and local industry interactions.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {placements.slice(0, 2).map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-white border border-slate-200">
                  <div className="flex items-center gap-2 text-[#102A43] font-semibold text-sm">
                    <Briefcase className="w-4 h-4 text-[#2563EB]" />
                    {p.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{p.summary}</p>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
              <strong className="text-[#102A43]">Verification Note:</strong> The existing CAS
              website references organisations including HDFC Bank, IBM, ICICI Bank, TCS, HCL,
              and Wipro. These are noted strictly as historical references pending current
              recruitment partner confirmation by CAS Management.
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/placements')}
                className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-sm font-semibold cursor-pointer"
              >
                Explore Career Cell
              </button>
              <button
                type="button"
                onClick={() => setCallbackModalOpen(true)}
                className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-[#102A43] text-sm font-medium cursor-pointer"
              >
                Placement Enquiry
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: STUDENT TESTIMONIALS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
              Student Voices
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
              Student Testimonials
            </h2>
            <p className="text-xs text-slate-500 mt-1.5">
              Verified student names and programmes from the CAS Azamgarh portal, manageable by
              administrators in the CMS.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="p-5 rounded-xl border border-slate-200 bg-[#F4F7FB] flex flex-col justify-between"
              >
                <p className="text-sm text-[#263238] leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#102A43] text-[#F4B942] text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(t.studentName)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">{t.studentName}</p>
                    <p className="text-xs text-slate-500">Programme: {t.courseName}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12: SCHOLARSHIPS & STUDENT SUPPORT */}
      <section className="py-16 lg:py-20 bg-[#F4F7FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
              Inclusive Education Support
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
              Scholarships & Student Fee Support
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Contact the Admission Office to understand eligibility, required documents and
              applicable scholarship conditions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {scholarships.map((s) => (
              <div
                key={s.id}
                className="p-5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <HeartHandshake className="w-6 h-6 text-[#2563EB] mb-3" />
                  <p className="text-xs font-bold text-[#102A43]">{s.benefitLabel}</p>
                  <h3 className="font-display font-semibold text-sm text-[#102A43] mt-1">
                    {s.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => navigate('/scholarships')}
              className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View Scholarship Guidance & Required Verification Note
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 13: LATEST NEWS & NOTIFICATIONS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
                Student Corner & Notice Board
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
                Latest News & Notifications
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex p-1 bg-[#F4F7FB] rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setNoticeTab('active')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    noticeTab === 'active'
                      ? 'bg-white text-[#102A43] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Current ({activeNotices.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNoticeTab('archive')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    noticeTab === 'archive'
                      ? 'bg-white text-[#102A43] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Archive ({archivedNotices.length})
                </button>
              </div>
              <select
                value={noticeFilter}
                onChange={(e) => setNoticeFilter(e.target.value)}
                aria-label="Filter notices by category"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-[#263238]"
              >
                <option value="All">All Categories</option>
                {data?.noticeCategories.map((nc) => (
                  <option key={nc.id} value={nc.name}>
                    {nc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
            {displayedNotices.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No announcements found in this view.
              </p>
            ) : (
              displayedNotices.map((notice) => (
                <div
                  key={notice.id}
                  className="p-5 bg-white hover:bg-[#F4F7FB] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-[#2563EB]">{notice.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Published: {notice.publishDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Valid until: {notice.expiryDate}</span>
                      {notice.isDemoData && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 font-medium">Demo Data</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display font-semibold text-base text-[#102A43]">
                      {notice.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">{notice.description}</p>
                  </div>
                  {notice.attachmentUrl && (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] hover:border-[#2563EB] shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Download PDF
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* SECTION 14: ADMISSION ENQUIRY CTA */}
      <section className="py-14 bg-[#2563EB] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Your Future Starts Here!
            </h2>
            <p className="text-sm sm:text-base text-blue-100 mt-2">
              Take the first step towards your academic and professional journey with College of
              Advance Studies, Azamgarh.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/admission-enquiry')}
              className="px-6 py-3 rounded-lg bg-[#F4B942] hover:bg-[#e5aa31] text-[#102A43] text-sm font-bold whitespace-nowrap cursor-pointer"
            >
              Apply Now
            </button>
            <button
              type="button"
              onClick={() => setCallbackModalOpen(true)}
              className="px-5 py-3 rounded-lg bg-white text-[#102A43] hover:bg-slate-100 text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Request a Callback
            </button>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                'Hello CAS Azamgarh, I would like admission information.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-lg bg-[#102A43] hover:bg-[#0b1f33] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#F4B942]" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 15: CONTACT SECTION WITH GOOGLE MAPS */}
      <section className="py-16 lg:py-20 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
              Visit or Contact Us
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#102A43] mt-1">
              Campus Location & Admission Helpdesk
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <CampusMap address={address} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <MapPin className="w-4 h-4 text-[#2563EB] mb-2" />
                  <p className="text-xs font-semibold text-[#102A43]">Address</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{address}</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <Phone className="w-4 h-4 text-[#2563EB] mb-2" />
                  <p className="text-xs font-semibold text-[#102A43]">Phone Numbers</p>
                  <div className="text-xs text-slate-600 mt-1 space-y-1 tabular-nums">
                    <a href={`tel:${phone1.replace(/\s+/g, '')}`} className="block hover:text-[#2563EB]">
                      {phone1}
                    </a>
                    <a href={`tel:${phone2.replace(/\s+/g, '')}`} className="block hover:text-[#2563EB]">
                      {phone2}
                    </a>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <Mail className="w-4 h-4 text-[#2563EB] mb-2" />
                  <p className="text-xs font-semibold text-[#102A43]">Official Email</p>
                  <a
                    href={`mailto:${email}`}
                    className="text-xs text-[#2563EB] hover:underline mt-1 block break-all"
                  >
                    {email}
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="p-6 rounded-xl bg-white border border-slate-200">
                <h3 className="font-display font-bold text-lg text-[#102A43]">
                  Send a Message
                </h3>
                <p className="text-xs text-slate-600 mt-1 mb-5">
                  Have questions about eligibility, scholarships, or campus timings? Write to us.
                </p>

                {contactSent && (
                  <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Your message has been submitted to CAS Administration.
                  </div>
                )}
                {contactError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {contactError}
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Mobile *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Message *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={contactBusy}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#102A43] hover:bg-[#1a3e60] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                  >
                    {contactBusy ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
