import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  HeartHandshake,
  Laptop,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { CampusMap } from '../components/CampusMap.tsx';

function initials(name: string) {
  const c = name.replace(/^(Mr\.|Ms\.|Miss|Dr\.|Mrs\.)\s+/i, '').trim();
  const p = c.split(/\s+/);
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase();
}

const PageBanner: React.FC<{ kicker: string; title: string; subtitle: string }> = ({
  kicker,
  title,
  subtitle,
}) => (
  <section className="bg-[#102A43] text-white py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <p className="text-xs font-semibold tracking-wider text-[#F4B942] uppercase">{kicker}</p>
      <h1 className="font-display font-bold text-3xl sm:text-4xl mt-1">{title}</h1>
      <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl">{subtitle}</p>
    </div>
  </section>
);

export const AboutPage: React.FC = () => {
  const { data, navigate } = usePortal();
  const s = data?.settings || {};
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="About CAS Azamgarh"
        title="College of Advance Studies (CAS)"
        subtitle="An IT & Management College · A Unit of Futuristic Foundation of Advance Studies and Research"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="font-display font-bold text-2xl text-[#102A43]">
            Institutional Introduction
          </h2>
          <p className="text-sm sm:text-base text-[#263238] leading-relaxed">
            {s.about_intro}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Located at Basdev Nagar, Nibi (Belaisa), Post-Palhani, District Azamgarh, Uttar
            Pradesh – 276001, CAS combines undergraduate, postgraduate, diploma, and NIELIT-related
            computer courses with hands-on laboratory guidance.
          </p>
        </div>

        <div id="management" className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#102A43]">
            Management & Governance
          </h2>
          <p className="text-sm text-[#263238] leading-relaxed">
            College of Advance Studies operates as a unit under the trust{' '}
            <strong>Futuristic Foundation of Advance Studies and Research</strong>. Academic
            coordination on campus is led by Centre Head / Coordinator{' '}
            <strong>Mr. Chandra Bhushan Gupta</strong> (MCA, BCA, B.Ed., 16 Years experience).
          </p>
          <p className="text-xs text-slate-500">
            Additional management committee profiles and trustee details: Information to be updated
            by CAS Administration.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/vision-mission')}
              className="px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold cursor-pointer"
            >
              Vision & Mission
            </button>
            <button
              type="button"
              onClick={() => navigate('/institutional-profile')}
              className="px-4 py-2 rounded-lg border border-slate-300 text-[#102A43] text-xs font-semibold cursor-pointer"
            >
              Institutional Profile & ISO Certification
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const VisionMissionPage: React.FC = () => {
  const { data } = usePortal();
  const s = data?.settings || {};
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Purpose & Direction"
        title="Vision & Mission"
        subtitle="Guiding educational standards at College of Advance Studies, Azamgarh."
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-7 space-y-3">
          <p className="text-xs font-semibold text-[#2563EB] uppercase">Institutional Vision</p>
          <h2 className="font-display font-bold text-xl text-[#102A43]">Our Vision</h2>
          <p className="text-sm text-[#263238] leading-relaxed">{s.vision_text}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-7 space-y-3">
          <p className="text-xs font-semibold text-[#2563EB] uppercase">Institutional Mission</p>
          <h2 className="font-display font-bold text-xl text-[#102A43]">Our Mission</h2>
          <p className="text-sm text-[#263238] leading-relaxed">{s.mission_text}</p>
        </div>
      </div>
    </div>
  );
};

export const InstitutionalProfilePage: React.FC = () => {
  const { data } = usePortal();
  const s = data?.settings || {};
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Verified Records"
        title="Institutional Profile & Accreditation"
        subtitle="Official institutional details, quality certification, and contact references."
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <dl className="divide-y divide-slate-200 text-sm">
            {[
              ['Institution Name', s.institution_name || 'College of Advance Studies (CAS)'],
              ['Parent Trust', 'Futuristic Foundation of Advance Studies and Research'],
              ['Quality Certification', s.iso_certification || 'ISO 9001:2015 Certified · Certificate No. SMS/QMS/D19/1874'],
              ['Campus Location', s.address],
              ['Official Website', 'https://casazamgarh.org.in/'],
              ['Contact Numbers', `${s.phone_primary} / ${s.phone_secondary}`],
              ['Official Email', s.email],
              [
                'University Affiliations & Approvals',
                'Information to be updated by CAS Administration (Contact the Admission Office for verified affiliation certificates).',
              ],
            ].map(([label, val]) => (
              <div key={label} className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="font-semibold text-[#102A43]">{label}</dt>
                <dd className="sm:col-span-2 text-[#263238]">{val}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div id="accreditation" className="bg-white rounded-xl border border-slate-200 p-6 flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display font-bold text-base text-[#102A43]">
              ISO 9001:2015 Quality Management System
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Certificate No. SMS/QMS/D19/1874. For university affiliation letters, NIELIT
              centre codes, or regulatory documentation, please contact the CAS Administration
              Office directly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdmissionsOverviewPage: React.FC = () => {
  const { navigate } = usePortal();
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Admissions"
        title="Admissions Overview & Process"
        subtitle="Academic Session 2027–28 · Undergraduate, Postgraduate, Diploma & Certificate Programmes"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div id="process" className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#102A43]">
            Step-by-Step Admission Process
          </h2>
          <ol className="space-y-3 text-sm text-[#263238] list-decimal list-inside">
            <li>
              <strong>Online Admission Enquiry:</strong> Submit your details and preferred
              programme online to receive a unique <span className="font-mono">CAS2027</span>{' '}
              tracking number.
            </li>
            <li>
              <strong>Academic Counselling:</strong> Our Admission Team contacts you for
              programme guidance, eligibility verification, and scholarship screening.
            </li>
            <li>
              <strong>Document Verification & Campus Visit:</strong> Submit original academic
              marksheets, ID proof, and applicable scholarship certificates at the CAS Azamgarh
              Admission Office.
            </li>
            <li>
              <strong>Fee Deposit & Confirmation:</strong> Complete enrolment formalities upon
              official approval.
            </li>
          </ol>
          <div className="pt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/admission-enquiry')}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
            >
              Fill Online Admission Enquiry
            </button>
            <button
              type="button"
              onClick={() => navigate('/scholarships')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-[#102A43] text-sm font-semibold cursor-pointer"
            >
              View Scholarship Support
            </button>
          </div>
        </div>

        <div id="fees" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-display font-bold text-lg text-[#102A43]">Eligibility Criteria</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Eligibility norms vary by Undergraduate, Postgraduate, Diploma, and Certificate
              category. Contact the Admission Office for updated eligibility details before
              finalising admission.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-display font-bold text-lg text-[#102A43]">Fee Information</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Contact the Admission Office (+91 9918301402 / +91 9336859448) for updated
              programme-wise fee schedules and applicable scholarship concessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FacultyPage: React.FC = () => {
  const { data } = usePortal();
  const faculty = data?.faculty || [];
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Academic Leadership"
        title="Faculty & Lab Instructors"
        subtitle="Verified faculty profiles, qualifications, and teaching experience at CAS Azamgarh."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {faculty.map((f) => (
          <div
            key={f.id}
            className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-4 mb-4">
                {f.photoUrl ? (
                  <img
                    src={f.photoUrl}
                    alt={f.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#102A43] text-[#F4B942] font-display font-bold text-lg flex items-center justify-center shrink-0">
                    {initials(f.name)}
                  </div>
                )}
                <div>
                  <h2 className="font-display font-bold text-lg text-[#102A43]">{f.name}</h2>
                  <p className="text-xs font-semibold text-[#2563EB]">{f.designation}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{f.department}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{f.bio}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <p>
                <strong className="text-[#102A43]">Qualifications:</strong>{' '}
                {f.qualificationSummary}
              </p>
              <p>
                <strong className="text-[#102A43]">Experience:</strong> {f.experienceLabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CampusPage: React.FC = () => {
  const { data, navigate } = usePortal();
  const s = data?.settings || {};
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Campus & Facilities"
        title="Infrastructure, Labs, Library & Hostel"
        subtitle="Learning spaces supporting practical IT, Management, Commerce, and Arts education in Azamgarh."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div id="labs" className="bg-white rounded-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
            <img
              src="/src/assets/images/cas_computer_lab_1796632276310.jpg"
              alt="CAS Computer Laboratories"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] uppercase">
              <Laptop className="w-4 h-4" /> Computer Laboratories
            </div>
            <h2 className="font-display font-bold text-2xl text-[#102A43]">
              Practical Computer Laboratory Facilities
            </h2>
            <p className="text-sm text-[#263238] leading-relaxed">
              Dedicated lab sessions supervised by qualified Lab Instructors support students across
              BCA, MCA, PGDCA, DCA, O Level, CCC, CCA, ECC, and MOA programmes.
            </p>
          </div>
        </div>

        <div id="library" className="bg-white rounded-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB] uppercase">
              <BookOpen className="w-4 h-4" /> Central Library
            </div>
            <h2 className="font-display font-bold text-2xl text-[#102A43]">
              Academic Library (2,000+ Books)
            </h2>
            <p className="text-sm text-[#263238] leading-relaxed">{s.library_note}</p>
          </div>
          <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
            <img
              src="/src/assets/images/cas_library_hall_1796632276603.jpg"
              alt="CAS Central Library"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-2">
            <h3 className="font-display font-bold text-lg text-[#102A43]">Hostel Facilities</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{s.hostel_note}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-2">
            <h3 className="font-display font-bold text-lg text-[#102A43]">
              Classrooms, Sports & Student Activities
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Structured classrooms and campus sports & co-curricular events encourage holistic
              student participation throughout the academic year.
            </p>
            <button
              type="button"
              onClick={() => navigate('/gallery')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline pt-1 cursor-pointer"
            >
              View Campus Gallery <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PlacementsPage: React.FC = () => {
  const { data, setCallbackModalOpen } = usePortal();
  const placements = data?.placements || [];
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Career Development"
        title="Placements & Career Cell"
        subtitle="Career counselling, internship guidance, and verified institutional placement records."
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-center">
          <img
            src="/src/assets/images/cas_career_workshop_1796632278616.jpg"
            alt="Placement Guidance Workshop"
            referrerPolicy="no-referrer"
            className="w-full md:w-72 rounded-xl object-cover aspect-[4/3]"
          />
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#102A43]">
              CAS Career Guidance & Placement Support
            </h2>
            <p className="text-sm text-[#263238] leading-relaxed">
              The Career Development team organises career counselling, resume preparation,
              internship guidance, and employer interaction workshops for undergraduate and
              postgraduate students.
            </p>
            <button
              type="button"
              onClick={() => setCallbackModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
            >
              Request Placement Cell Contact
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {placements.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-[#2563EB] uppercase">{item.itemType}</span>
                <span>{item.isVerified ? 'Verified Activity' : 'Requires Confirmation'}</span>
              </div>
              <h3 className="font-display font-bold text-base text-[#102A43]">{item.title}</h3>
              {item.organisationRef && (
                <p className="text-xs font-medium text-slate-700">
                  Reference: {item.organisationRef}
                </p>
              )}
              <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ScholarshipsPage: React.FC = () => {
  const { data, navigate } = usePortal();
  const list = data?.scholarships || [];
  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Student Welfare"
        title="Scholarships & Fee Support Provisions"
        subtitle="Fee support provisions referenced on the official CAS Azamgarh website."
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-2">
              <div className="flex items-center justify-between">
                <HeartHandshake className="w-5 h-5 text-[#2563EB]" />
                <span className="text-xs font-bold text-[#102A43]">{s.benefitLabel}</span>
              </div>
              <h2 className="font-display font-bold text-lg text-[#102A43]">{s.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#263238]">
            <p className="font-semibold text-[#102A43]">Important Verification Guidance</p>
            <p className="text-xs text-slate-600 mt-1">
              Contact the Admission Office to understand eligibility, required documents and
              applicable scholarship conditions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admission-enquiry')}
            className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            Enquire with Admission Office
          </button>
        </div>
      </div>
    </div>
  );
};

export const StudentCornerPage: React.FC = () => {
  const { data } = usePortal();
  const [tab, setTab] = useState<'active' | 'archive'>('active');
  const [catFilter, setCatFilter] = useState('All');

  const notices = (tab === 'active' ? data?.activeNotices : data?.archivedNotices) || [];
  const filtered = notices.filter(
    (n) => catFilter === 'All' || n.categoryName === catFilter
  );

  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Student Corner"
        title="Notices, Examination Updates, Results & Downloads"
        subtitle="Official announcements and automatically archived notices from CAS Azamgarh."
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex p-1 bg-white rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                tab === 'active' ? 'bg-[#102A43] text-white' : 'text-slate-600'
              }`}
            >
              Current Announcements ({data?.activeNotices.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setTab('archive')}
              className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                tab === 'archive' ? 'bg-[#102A43] text-white' : 'text-slate-600'
              }`}
            >
              Expired Archive ({data?.archivedNotices.length || 0})
            </button>
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="All">All Categories</option>
            {data?.noticeCategories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No notices in this category.</p>
          ) : (
            filtered.map((n) => (
              <div key={n.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 flex flex-wrap gap-2 mb-1">
                    <span className="font-semibold text-[#2563EB]">{n.categoryName}</span>
                    <span>·</span>
                    <span className="tabular-nums">Date: {n.publishDate}</span>
                    <span>·</span>
                    <span className="tabular-nums">Expires: {n.expiryDate}</span>
                    {n.isDemoData && <span className="text-amber-700 font-medium">· Demo Data</span>}
                  </div>
                  <h2 className="font-display font-bold text-base text-[#102A43]">{n.title}</h2>
                  <p className="text-sm text-slate-600 mt-1">{n.description}</p>
                </div>
                {n.attachmentUrl ? (
                  <a
                    href={n.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF Attachment
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 shrink-0">
                    <FileText className="w-3.5 h-3.5" /> Notice Text
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const GalleryPage: React.FC = () => {
  const { data } = usePortal();
  const [cat, setCat] = useState('All');
  const [lightbox, setLightbox] = useState<{ url: string; title: string; caption: string } | null>(
    null
  );
  const items = data?.gallery || [];
  const cats = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = cat === 'All' ? items : items.filter((i) => i.category === cat);

  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Campus Life"
        title="Campus Gallery"
        subtitle="Photographs of College of Advance Studies academic buildings, labs, library, and student activities."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap gap-1.5 p-1 bg-white rounded-lg border border-slate-200 w-fit">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                cat === c ? 'bg-[#102A43] text-white' : 'text-slate-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setLightbox({ url: g.imageUrl, title: g.title, caption: g.caption })}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden text-left hover:border-[#2563EB] transition-colors cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={g.imageUrl}
                  alt={g.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold text-[#2563EB]">{g.category}</p>
                <h2 className="font-display font-bold text-base text-[#102A43] mt-0.5">
                  {g.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1">{g.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <p className="font-display font-bold text-sm text-[#102A43]">{lightbox.title}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain bg-slate-900"
            />
            <p className="px-5 py-3 text-xs text-slate-600">{lightbox.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { data } = usePortal();
  const s = data?.settings || {};
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const address =
    s.address ||
    'In Front of Krishi Mandi, Basdev Nagar, Nibi (Belaisa), Post-Palhani, District Azamgarh, Uttar Pradesh – 276001';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (e: any) {
      setErr(e?.message || 'Unable to send');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <PageBanner
        kicker="Get in Touch"
        title="Contact College of Advance Studies"
        subtitle="Visit our campus in Azamgarh or reach our Admission Office by phone, email, or WhatsApp."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <CampusMap address={address} />
          <div className="bg-white rounded-xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <MapPin className="w-4 h-4 text-[#2563EB] mb-1.5" />
              <p className="font-semibold text-[#102A43]">Address</p>
              <p className="text-slate-600 mt-1">{address}</p>
            </div>
            <div>
              <Phone className="w-4 h-4 text-[#2563EB] mb-1.5" />
              <p className="font-semibold text-[#102A43]">Phone</p>
              <p className="text-slate-600 mt-1 tabular-nums">{s.phone_primary}</p>
              <p className="text-slate-600 tabular-nums">{s.phone_secondary}</p>
            </div>
            <div>
              <Mail className="w-4 h-4 text-[#2563EB] mb-1.5" />
              <p className="font-semibold text-[#102A43]">Email</p>
              <p className="text-[#2563EB] mt-1">{s.email}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#102A43]">Contact Form</h2>
            {sent && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Your message has been sent.
              </div>
            )}
            {err && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {err}
              </div>
            )}
            <form onSubmit={submit} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <input
                type="email"
                required
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number *"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 tabular-nums"
              />
              <input
                type="text"
                required
                placeholder="Subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <textarea
                rows={4}
                required
                placeholder="Your Message *"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 rounded-lg bg-[#102A43] text-white text-sm font-semibold cursor-pointer"
              >
                {busy ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{ mode: 'privacy' | 'terms' }> = ({ mode }) => (
  <div className="bg-[#F4F7FB] min-h-screen pb-16">
    <PageBanner
      kicker="Institutional Policy"
      title={mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
      subtitle="College of Advance Studies (CAS), Azamgarh · Futuristic Foundation of Advance Studies and Research"
    />
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4 text-sm text-[#263238] leading-relaxed">
        {mode === 'privacy' ? (
          <>
            <p>
              College of Advance Studies (CAS), Azamgarh collects only the personal and academic
              information voluntarily submitted through our Online Admission Enquiry and Contact
              forms for academic counselling and admission processing.
            </p>
            <p>
              Submitted enquiry records are stored securely with role-based administrative access
              controls. We do not sell or share prospective student contact data with third-party
              marketers.
            </p>
            <p>
              This platform also integrates Google Maps Platform features, which are subject to
              the Google Maps End User Additional Terms of Service and Google Privacy Policy.
            </p>
          </>
        ) : (
          <>
            <p>
              Academic programme descriptions, durations, and institutional highlights displayed
              on this website are sourced from College of Advance Studies (CAS), Azamgarh records
              and remain subject to official verification by the CAS Administration Office.
            </p>
            <p>
              Submission of an Online Admission Enquiry generates a tracking reference ID for
              counselling purposes and does not constitute confirmed admission until original
              documents and applicable fees are verified at the campus Admission Office.
            </p>
          </>
        )}
      </div>
    </div>
  </div>
);
