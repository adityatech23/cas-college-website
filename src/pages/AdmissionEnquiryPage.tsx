import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';

export const AdmissionEnquiryPage: React.FC = () => {
  const { data, preselectedCourse, setPreselectedCourse, navigate } = usePortal();
  const [activeTab, setActiveTab] = useState<'form' | 'track'>('form');

  const [form, setForm] = useState({
    fullName: '',
    fatherName: '',
    motherName: '',
    dob: '',
    gender: 'Male',
    mobile: '',
    whatsapp: '',
    email: '',
    state: 'Uttar Pradesh',
    district: 'Azamgarh',
    fullAddress: '',
    highestQualification: '10+2 (Intermediate)',
    institutionName: '',
    boardUniversity: '',
    passingYear: '2026',
    percentageCgpa: '',
    courseName: preselectedCourse || '',
    academicSession: '2027-28',
    studyMode: 'Regular',
    preferredContactMethod: 'Phone',
    requestCounsellingCall: true,
    declarationAccepted: false,
    websiteHp: '', // anti-spam honeypot
  });

  useEffect(() => {
    if (preselectedCourse) {
      setForm((prev) => ({ ...prev, courseName: preselectedCourse }));
    }
  }, [preselectedCourse]);

  useEffect(() => {
    if (window.location.hash === '#track') {
      setActiveTab('track');
    }
  }, []);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    enquiryCode: string;
    fullName: string;
    courseName: string;
    academicSession: string;
    notificationStatus?: {
      inAppSaved: boolean;
      emailConfigured: boolean;
      whatsappConfigured: boolean;
    };
  } | null>(null);

  // Enquiry tracker state
  const [trackCode, setTrackCode] = useState('');
  const [trackMobile, setTrackMobile] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackResult, setTrackResult] = useState<any>(null);

  const courses = data?.courses || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const mobileDigits = form.mobile.replace(/\D/g, '');
    const normalizedMobile = mobileDigits.length > 10 ? mobileDigits.slice(-10) : mobileDigits;
    if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.courseName) {
      setError('Please select a CAS programme.');
      return;
    }
    if (!form.declarationAccepted) {
      setError('Please confirm the declaration checkbox before submitting.');
      return;
    }

    const matchedCourse = courses.find((c) => c.name === form.courseName);

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          mobile: normalizedMobile,
          courseId: matchedCourse?.id ?? null,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit admission enquiry.');
      }
      setSubmittedResult(json);
      setPreselectedCourse('');
    } catch (err: any) {
      setError(err?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackResult(null);
    setTrackBusy(true);
    try {
      const res = await fetch(
        `/api/public/enquiries/track?code=${encodeURIComponent(
          trackCode.trim()
        )}&mobile=${encodeURIComponent(trackMobile.trim())}`
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Record not found.');
      setTrackResult(json);
    } catch (err: any) {
      setTrackError(err?.message || 'Lookup failed.');
    } finally {
      setTrackBusy(false);
    }
  };

  return (
    <div className="bg-[#F4F7FB] min-h-screen pb-16">
      <section className="bg-[#102A43] text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#F4B942] uppercase">
              Admissions 2027–28
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-4xl mt-1">
              Online Admission Enquiry – Academic Session 2027–28
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              Submit your enquiry online to receive a unique tracking ID and counselling support
              from College of Advance Studies, Azamgarh.
            </p>
          </div>

          <div className="flex p-1 bg-white/10 rounded-lg border border-white/15 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('form')}
              className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                activeTab === 'form' ? 'bg-[#F4B942] text-[#102A43]' : 'text-white'
              }`}
            >
              New Enquiry Form
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('track')}
              className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                activeTab === 'track' ? 'bg-[#F4B942] text-[#102A43]' : 'text-white'
              }`}
            >
              Track Enquiry
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {activeTab === 'track' ? (
          <div className="max-w-xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="font-display font-bold text-xl text-[#102A43]">
                Track Your Admission Enquiry
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Enter your unique Enquiry ID (e.g., CAS2027-0001) and registered 10-digit mobile
                number.
              </p>
            </div>
            <form onSubmit={handleTrack} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Enquiry ID *
                </label>
                <input
                  type="text"
                  required
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="e.g. CAS2027-0001"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono uppercase focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Registered Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={trackMobile}
                  onChange={(e) => setTrackMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={trackBusy}
                className="w-full py-2.5 px-4 rounded-lg bg-[#102A43] hover:bg-[#1b3c5d] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                {trackBusy ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {trackError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {trackError}
              </div>
            )}

            {trackResult && (
              <div className="p-4 rounded-xl bg-[#F4F7FB] border border-slate-200 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#102A43]">
                    {trackResult.enquiryCode}
                  </span>
                  <span className="font-semibold text-[#2563EB]">{trackResult.status}</span>
                </div>
                <p className="font-medium text-[#102A43]">{trackResult.fullName}</p>
                <p className="text-xs text-slate-600">Programme: {trackResult.courseName}</p>
                <p className="text-xs text-slate-600">
                  Assigned Counsellor: {trackResult.assignedCounsellorName}
                </p>
                {trackResult.followUpDate && (
                  <p className="text-xs text-slate-600 tabular-nums">
                    Scheduled Follow-up: {trackResult.followUpDate}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : submittedResult ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 max-w-2xl mx-auto text-center space-y-5">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <div>
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                Enquiry Recorded
              </p>
              <h2 className="font-display font-bold text-2xl text-[#102A43] mt-1">
                Thank You, {submittedResult.fullName}
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Your admission enquiry for <strong>{submittedResult.courseName}</strong> (Session{' '}
                {submittedResult.academicSession}) has been saved in the CAS Admission system.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F7FB] border border-slate-200 inline-block">
              <p className="text-xs text-slate-500">Your Unique Enquiry Reference ID</p>
              <p className="font-mono font-bold text-2xl text-[#102A43] mt-1 tabular-nums">
                {submittedResult.enquiryCode}
              </p>
            </div>

            <div className="text-xs text-slate-600 space-y-1 max-w-md mx-auto">
              <p>
                Admin notification created in CAS CRM.
                {!submittedResult.notificationStatus?.emailConfigured &&
                  ' Automated email/WhatsApp dispatch requires SMTP/WhatsApp API credentials to be configured by CAS IT.'}
              </p>
              <p className="pt-1">
                Admission Helpdesk: +91 9918301402 / +91 9336859448 · cas.azm@gmail.com
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTrackCode(submittedResult.enquiryCode);
                  setActiveTab('track');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-sm font-semibold cursor-pointer"
              >
                Track This Enquiry
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedResult(null);
                  navigate('/courses');
                }}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-[#102A43] text-sm font-medium cursor-pointer"
              >
                Explore Other Programmes
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Honeypot hidden field */}
            <input
              type="text"
              name="websiteHp"
              tabIndex={-1}
              autoComplete="off"
              value={form.websiteHp}
              onChange={(e) => setForm({ ...form, websiteHp: e.target.value })}
              className="hidden"
              aria-hidden="true"
            />

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* SECTION A: PERSONAL DETAILS */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-display font-bold text-lg text-[#102A43] border-b border-slate-100 pb-3 mb-5">
                Section A: Personal Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Father&rsquo;s Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fatherName}
                    onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Mother&rsquo;s Name
                  </label>
                  <input
                    type="text"
                    value={form.motherName}
                    onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="Optional if same as mobile"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Address
                  </label>
                  <input
                    type="text"
                    value={form.fullAddress}
                    onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
                    placeholder="Village / Mohalla, Post, Pin Code"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION B: EDUCATIONAL DETAILS */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-display font-bold text-lg text-[#102A43] border-b border-slate-100 pb-3 mb-5">
                Section B: Educational Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Highest Qualification *
                  </label>
                  <select
                    value={form.highestQualification}
                    onChange={(e) =>
                      setForm({ ...form, highestQualification: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="10th (High School)">10th (High School)</option>
                    <option value="10+2 (Intermediate)">10+2 (Intermediate)</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Graduation (BCA / BBA / B.Com / BA / B.Sc.)">
                      Graduation (BCA / BBA / B.Com / BA / B.Sc.)
                    </option>
                    <option value="Postgraduation">Postgraduation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    School / College Name
                  </label>
                  <input
                    type="text"
                    value={form.institutionName}
                    onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Board / University
                  </label>
                  <input
                    type="text"
                    value={form.boardUniversity}
                    onChange={(e) => setForm({ ...form, boardUniversity: e.target.value })}
                    placeholder="e.g. UP Board / CBSE / VBSPU"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Passing Year
                  </label>
                  <input
                    type="text"
                    value={form.passingYear}
                    onChange={(e) => setForm({ ...form, passingYear: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Percentage / CGPA
                  </label>
                  <input
                    type="text"
                    value={form.percentageCgpa}
                    onChange={(e) => setForm({ ...form, percentageCgpa: e.target.value })}
                    placeholder="e.g. 74% or Appearing"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#2563EB] focus:outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* SECTION C & D: COURSE SELECTION & ADMISSION PREFERENCES */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-display font-bold text-lg text-[#102A43] border-b border-slate-100 pb-3 mb-5">
                Section C & D: Course Selection & Admission Preferences
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Select Programme *
                  </label>
                  <select
                    required
                    value={form.courseName}
                    onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="">-- Choose a CAS Academic Programme --</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.duration})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Academic Session
                  </label>
                  <select
                    value={form.academicSession}
                    onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="2027-28">2027–28</option>
                    <option value="2026-27">2026–27</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Study Mode (where applicable)
                  </label>
                  <select
                    value={form.studyMode}
                    onChange={(e) => setForm({ ...form, studyMode: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Regular">Regular Campus Programme</option>
                    <option value="Morning Batch">Morning Lab / Certificate Batch</option>
                    <option value="Afternoon Batch">Afternoon Lab / Certificate Batch</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Contact Method
                  </label>
                  <select
                    value={form.preferredContactMethod}
                    onChange={(e) =>
                      setForm({ ...form, preferredContactMethod: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Phone">Phone Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#263238] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.requestCounsellingCall}
                      onChange={(e) =>
                        setForm({ ...form, requestCounsellingCall: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2563EB]"
                    />
                    Request a Counselling Call from CAS Admission Team
                  </label>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-4">
                Note: Document uploads are optional at the initial enquiry stage and are verified
                in person at the CAS Admission Office.
              </p>
            </div>

            {/* SECTION E: DECLARATION & SUBMIT */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <h2 className="font-display font-bold text-lg text-[#102A43]">
                Section E: Declaration
              </h2>
              <label className="flex items-start gap-3 text-sm text-[#263238] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.declarationAccepted}
                  onChange={(e) =>
                    setForm({ ...form, declarationAccepted: e.target.checked })
                  }
                  className="w-4 h-4 mt-1 accent-[#2563EB] shrink-0"
                />
                <span>
                  I confirm that the information provided is accurate and agree to be contacted by
                  College of Advance Studies regarding admission-related information.
                </span>
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                  <span>Protected submission · Instant CAS2027 reference ID</span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  {submitting ? 'SUBMITTING...' : 'SUBMIT ADMISSION ENQUIRY'}
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="mt-8 p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#2563EB]" />
            Need direct help? Call +91 9918301402 or +91 9336859448
          </span>
          <span>Official Email: cas.azm@gmail.com</span>
        </div>
      </div>
    </div>
  );
};
