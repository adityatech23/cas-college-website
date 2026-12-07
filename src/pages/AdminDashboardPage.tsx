import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Globe,
  GraduationCap,
  HeartHandshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { usePortal } from '../context/PortalContext.tsx';
import {
  AdminOverviewData,
  AdmissionEnquiry,
  Course,
  FacultyMember,
  GalleryItem,
  Notice,
  PlacementItem,
  Scholarship,
  SeoMetadataItem,
  Testimonial,
} from '../types.ts';
import { CasCrest } from '../components/CasCrest.tsx';
import {
  CourseDemandChart,
  EnquiryTrendSvg,
  StatusFunnelChart,
} from '../components/AdminCharts.tsx';

type AdminTab =
  | 'dashboard'
  | 'enquiries'
  | 'students'
  | 'courses'
  | 'faculty'
  | 'notices'
  | 'gallery'
  | 'testimonials'
  | 'placements'
  | 'scholarships'
  | 'messages'
  | 'content'
  | 'reports'
  | 'users'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Admission Enquiries', icon: ClipboardList },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'faculty', label: 'Faculty', icon: Users },
  { id: 'notices', label: 'News & Notifications', icon: Bell },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'placements', label: 'Placements', icon: Briefcase },
  { id: 'scholarships', label: 'Scholarships', icon: HeartHandshake },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'content', label: 'Website Content', icon: Globe },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'users', label: 'User Management', icon: UserCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Interested',
  'Follow-up Required',
  'Application Submitted',
  'Admission Confirmed',
  'Not Interested',
];

export const AdminDashboardPage: React.FC = () => {
  const { firebaseUser, dbUser, loading: authLoading, error: authError, signInWithGoogle, logout, getFreshToken } =
    useAuth();
  const { navigate, refreshData } = usePortal();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [courseCats, setCourseCats] = useState<{ id: number; slug: string; name: string }[]>([]);
  const [facultyList, setFacultyList] = useState<FacultyMember[]>([]);
  const [noticesList, setNoticesList] = useState<Notice[]>([]);
  const [noticeCats, setNoticeCats] = useState<{ id: number; name: string }[]>([]);
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  const [testimonialsList, setTestimonialsList] = useState<Testimonial[]>([]);
  const [placementsList, setPlacementsList] = useState<PlacementItem[]>([]);
  const [scholarshipsList, setScholarshipsList] = useState<Scholarship[]>([]);
  const [messagesList, setMessagesList] = useState<any[]>([]);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [seoList, setSeoList] = useState<SeoMetadataItem[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [toast, setToast] = useState<string>('');
  const [busy, setBusy] = useState(false);

  // CRM Filters & Drawer
  const [enqSearch, setEnqSearch] = useState('');
  const [enqStatus, setEnqStatus] = useState('All');
  const [enqCourse, setEnqCourse] = useState('All');
  const [selectedEnq, setSelectedEnq] = useState<AdmissionEnquiry | null>(null);
  const [enqHistory, setEnqHistory] = useState<{ followUps: any[]; assignments: any[] }>({
    followUps: [],
    assignments: [],
  });
  const [enqPatch, setEnqPatch] = useState({
    status: '',
    assignedCounsellorName: '',
    followUpDate: '',
    internalNotes: '',
    followUpNote: '',
  });

  // CMS Modals / Forms
  const [editingCourse, setEditingCourse] = useState<Partial<Course> | null>(null);
  const [editingFaculty, setEditingFaculty] = useState<Partial<FacultyMember> | null>(null);
  const [editingNotice, setEditingNotice] = useState<Partial<Notice> | null>(null);
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Campus',
    imageUrl: '',
    caption: '',
  });
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);
  const [newPlacement, setNewPlacement] = useState({
    title: '',
    itemType: 'activity',
    studentName: '',
    courseName: '',
    organisationRef: '',
    summary: '',
    isVerified: false,
    isDemoData: true,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getFreshToken();
      if (!token) throw new Error('Not authenticated');
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Request failed');
      }
      return res;
    },
    [getFreshToken]
  );

  const loadOverview = useCallback(async () => {
    const res = await authFetch('/api/admin/overview');
    setOverview(await res.json());
  }, [authFetch]);

  const loadEnquiries = useCallback(async () => {
    const params = new URLSearchParams();
    if (enqSearch) params.set('search', enqSearch);
    if (enqStatus !== 'All') params.set('status', enqStatus);
    if (enqCourse !== 'All') params.set('course', enqCourse);
    const res = await authFetch(`/api/admin/enquiries?${params.toString()}`);
    setEnquiries(await res.json());
  }, [authFetch, enqSearch, enqStatus, enqCourse]);

  const loadTab = useCallback(
    async (activeTab: AdminTab) => {
      try {
        setBusy(true);
        if (activeTab === 'dashboard' || activeTab === 'reports') {
          await loadOverview();
          await loadEnquiries();
        } else if (activeTab === 'enquiries') {
          await loadEnquiries();
          const cRes = await authFetch('/api/admin/courses');
          const cData = await cRes.json();
          setCoursesList(cData.courses);
          const fRes = await authFetch('/api/admin/faculty');
          setFacultyList(await fRes.json());
        } else if (activeTab === 'students') {
          const res = await authFetch('/api/admin/students');
          setStudentsList(await res.json());
        } else if (activeTab === 'courses') {
          const res = await authFetch('/api/admin/courses');
          const d = await res.json();
          setCoursesList(d.courses);
          setCourseCats(d.categories);
        } else if (activeTab === 'faculty') {
          const res = await authFetch('/api/admin/faculty');
          setFacultyList(await res.json());
        } else if (activeTab === 'notices') {
          const res = await authFetch('/api/admin/notices');
          const d = await res.json();
          setNoticesList(d.notices);
          setNoticeCats(d.categories);
        } else if (activeTab === 'gallery') {
          const res = await authFetch('/api/admin/gallery');
          setGalleryList(await res.json());
        } else if (activeTab === 'testimonials') {
          const res = await authFetch('/api/admin/testimonials');
          setTestimonialsList(await res.json());
        } else if (activeTab === 'placements') {
          const res = await authFetch('/api/admin/placements');
          setPlacementsList(await res.json());
        } else if (activeTab === 'scholarships') {
          const res = await authFetch('/api/admin/scholarships');
          setScholarshipsList(await res.json());
        } else if (activeTab === 'messages') {
          const res = await authFetch('/api/admin/messages');
          setMessagesList(await res.json());
        } else if (activeTab === 'content' || activeTab === 'settings') {
          const res = await authFetch('/api/admin/settings');
          const d = await res.json();
          const map: Record<string, string> = {};
          for (const item of d.settings) map[item.key] = item.value;
          setSettingsForm(map);
          setSeoList(d.seo);
          await loadOverview();
        } else if (activeTab === 'users') {
          const res = await authFetch('/api/admin/users');
          const d = await res.json();
          setUsersList(d.users);
        }
      } catch (e: any) {
        showToast(e?.message || 'Unable to load section');
      } finally {
        setBusy(false);
      }
    },
    [authFetch, loadEnquiries, loadOverview]
  );

  useEffect(() => {
    if (firebaseUser && dbUser) {
      loadTab(tab);
    }
  }, [firebaseUser, dbUser, tab, loadTab]);

  const openEnquiryDrawer = async (enq: AdmissionEnquiry) => {
    setSelectedEnq(enq);
    setEnqPatch({
      status: enq.status,
      assignedCounsellorName: enq.assignedCounsellorName,
      followUpDate: enq.followUpDate,
      internalNotes: enq.internalNotes,
      followUpNote: '',
    });
    try {
      const res = await authFetch(`/api/admin/enquiries/${enq.id}/history`);
      setEnqHistory(await res.json());
    } catch {
      setEnqHistory({ followUps: [], assignments: [] });
    }
  };

  const saveEnquiryUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnq) return;
    try {
      const res = await authFetch(`/api/admin/enquiries/${selectedEnq.id}`, {
        method: 'PATCH',
        body: JSON.stringify(enqPatch),
      });
      const updated = await res.json();
      setSelectedEnq(updated);
      setEnqPatch((p) => ({ ...p, followUpNote: '' }));
      await loadEnquiries();
      await loadOverview();
      const hRes = await authFetch(`/api/admin/enquiries/${updated.id}/history`);
      setEnqHistory(await hRes.json());
      showToast(`Updated enquiry ${updated.enquiryCode}`);
    } catch (err: any) {
      showToast(err?.message || 'Update failed');
    }
  };

  const handleExportCsv = async () => {
    try {
      const token = await getFreshToken();
      if (!token) return;
      const res = await fetch('/api/admin/enquiries/export', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cas-admission-enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast('CSV export failed');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center">
        <p className="text-sm text-slate-600">Verifying CAS Admin session...</p>
      </div>
    );
  }

  // Admin Login Screen (Firebase Google Sign-In)
  if (!firebaseUser || !dbUser) {
    return (
      <div className="min-h-[100dvh] bg-[#F4F7FB] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <CasCrest className="w-11 h-11 shrink-0" />
            <div>
              <h1 className="font-display font-bold text-lg text-[#102A43]">
                CAS – College Management Administration
              </h1>
              <p className="text-xs text-slate-500">
                Protected CRM, Enquiry Tracking & CMS Portal
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}

          <p className="text-sm text-slate-600 leading-relaxed">
            Sign in with your verified Google account to access admission enquiries, follow-up
            schedules, course management, faculty records, and website CMS controls.
          </p>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3 px-4 rounded-lg bg-[#102A43] hover:bg-[#1a3e60] text-white text-sm font-semibold flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Shield className="w-4 h-4 text-[#F4B942]" />
            Sign In with Google
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-2 text-xs font-medium text-slate-600 hover:text-[#2563EB] inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Public CAS Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F4F7FB] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#102A43] text-slate-200 shrink-0 flex flex-col pt-[env(safe-area-inset-top)]">
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <CasCrest className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-white truncate">CAS Admin</p>
              <p className="text-[11px] text-[#F4B942] truncate">Management Portal</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            title="Public Website"
            className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <Globe className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs space-y-2">
          <p className="text-slate-300 truncate">{dbUser.email}</p>
          <div className="flex items-center justify-between">
            <span className="text-[#F4B942] capitalize">{dbUser.roleName}</span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              CAS – College Management Administration ·{' '}
              <span className="text-[#102A43] font-semibold">
                {SIDEBAR_ITEMS.find((s) => s.id === tab)?.label}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            {toast && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-md">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate('/admission-enquiry')}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-[#102A43] hover:border-[#2563EB] cursor-pointer whitespace-nowrap"
            >
              Open Enquiry Form
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-3.5 py-1.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              View Live Site
            </button>
          </div>
        </header>

        <main className="p-6 space-y-6 flex-1">
          {busy && !overview && (
            <div className="text-sm text-slate-500">Loading database records...</div>
          )}

          {/* 1. DASHBOARD OVERVIEW */}
          {tab === 'dashboard' && overview && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Database-Backed Metrics:</strong> All KPI counts, funnel charts, and
                conversion rates below are calculated live from PostgreSQL{' '}
                <code className="font-mono">admission_enquiries</code> rows (seed sample records
                are marked as <em>Demo Data</em>).
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                {[
                  { label: 'Total Enquiries', val: overview.kpis.totalEnquiries },
                  { label: 'New Enquiries', val: overview.kpis.newEnquiries },
                  { label: 'Pending Follow-ups', val: overview.kpis.pendingFollowUps },
                  { label: 'Contacted', val: overview.kpis.contactedStudents },
                  { label: 'Interested', val: overview.kpis.interestedStudents },
                  { label: 'Converted', val: overview.kpis.convertedAdmissions },
                  { label: 'Conversion Rate', val: `${overview.kpis.conversionRate}%` },
                ].map((k) => (
                  <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">{k.label}</p>
                    <p className="font-display font-bold text-2xl text-[#102A43] mt-1 tabular-nums">
                      {k.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm text-[#102A43]">
                    Admission Pipeline Funnel
                  </h2>
                  <StatusFunnelChart data={overview.statusDistribution} />
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm text-[#102A43]">
                    Enquiry Demand by Programme
                  </h2>
                  <CourseDemandChart data={overview.courseBreakdown} />
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <h2 className="font-display font-bold text-sm text-[#102A43]">
                    Daily Enquiry Trend
                  </h2>
                  <EnquiryTrendSvg data={overview.dailyTrend} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-sm text-[#102A43]">
                      Recent Notifications
                    </h2>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch('/api/admin/notifications/mark-read', { method: 'POST' });
                        await loadOverview();
                      }}
                      className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {overview.notifications.map((n) => (
                      <div key={n.id} className="py-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#102A43]">{n.title}</span>
                          <span className="text-slate-400 tabular-nums">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                  <h2 className="font-display font-bold text-sm text-[#102A43]">
                    Integration & Channel Status
                  </h2>
                  <div className="divide-y divide-slate-100 text-xs">
                    {[
                      {
                        name: 'Cloud SQL PostgreSQL Database',
                        ok: overview.integrations.databaseConnected,
                        note: 'Connected & persisting live enquiries, CRM & CMS data.',
                      },
                      {
                        name: 'Email Notification Dispatch (SMTP)',
                        ok: overview.integrations.emailSmtpConfigured,
                        note: overview.integrations.emailSmtpConfigured
                          ? 'Configured via server environment variables.'
                          : 'Not configured (requires SMTP_HOST secret). Enquiries stored in-app.',
                      },
                      {
                        name: 'WhatsApp Business API',
                        ok: overview.integrations.whatsappApiConfigured,
                        note: overview.integrations.whatsappApiConfigured
                          ? 'Configured.'
                          : 'Not configured (requires WHATSAPP_API_TOKEN). Public click-to-chat links active.',
                      },
                      {
                        name: 'Google Analytics 4 (GA4)',
                        ok: overview.integrations.ga4Configured,
                        note: overview.integrations.ga4Configured
                          ? 'Configured.'
                          : 'Optional measurement ID not configured yet.',
                      },
                    ].map((row) => (
                      <div key={row.name} className="py-2.5 flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-[#102A43]">{row.name}</p>
                          <p className="text-slate-500 mt-0.5">{row.note}</p>
                        </div>
                        <span
                          className={`font-semibold shrink-0 ${
                            row.ok ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {row.ok ? 'Active' : 'Needs Config'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ADMISSION ENQUIRIES CRM */}
          {tab === 'enquiries' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1">
                  <div className="relative min-w-[220px] flex-1 max-w-xs">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={enqSearch}
                      onChange={(e) => setEnqSearch(e.target.value)}
                      placeholder="Search ID, name, mobile, email..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                  <select
                    value={enqStatus}
                    onChange={(e) => setEnqStatus(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="All">All Statuses</option>
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <select
                    value={enqCourse}
                    onChange={(e) => setEnqCourse(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white max-w-[220px]"
                  >
                    <option value="All">All Courses</option>
                    {coursesList.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={loadEnquiries}
                    className="px-3.5 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold cursor-pointer"
                  >
                    Apply Filters
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#102A43] hover:border-[#2563EB] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F4F7FB] text-slate-600">
                      <th className="py-3 px-4 font-semibold">Enquiry ID</th>
                      <th className="py-3 px-4 font-semibold">Student</th>
                      <th className="py-3 px-4 font-semibold">Mobile / Email</th>
                      <th className="py-3 px-4 font-semibold">Programme</th>
                      <th className="py-3 px-4 font-semibold">Counsellor</th>
                      <th className="py-3 px-4 font-semibold">Follow-up</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-500">
                          No enquiries match the selected filters.
                        </td>
                      </tr>
                    ) : (
                      enquiries.map((e) => (
                        <tr key={e.id} className="hover:bg-[#F4F7FB]">
                          <td className="py-3 px-4 font-mono font-semibold text-[#102A43] tabular-nums whitespace-nowrap">
                            {e.enquiryCode}
                            {e.isDemoData && (
                              <span className="block text-[10px] font-sans text-amber-700">
                                Demo Data
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#102A43]">{e.fullName}</p>
                            <p className="text-slate-500">{e.highestQualification}</p>
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            <p>{e.mobile}</p>
                            <p className="text-slate-500 truncate max-w-[160px]">{e.email}</p>
                          </td>
                          <td className="py-3 px-4 max-w-[200px] truncate">{e.courseName}</td>
                          <td className="py-3 px-4">{e.assignedCounsellorName}</td>
                          <td className="py-3 px-4 tabular-nums">
                            {e.followUpDate || '—'}
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#2563EB] whitespace-nowrap">
                            {e.status}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => openEnquiryDrawer(e)}
                              className="px-3 py-1.5 rounded-md bg-[#102A43] text-white font-medium hover:bg-[#2563EB] cursor-pointer"
                            >
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. STUDENTS */}
          {tab === 'students' && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-[#102A43]">
                  Enrolled & Confirmed Students ({studentsList.length})
                </h2>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F7FB] text-slate-600">
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Programme</th>
                    <th className="py-3 px-4">Session</th>
                    <th className="py-3 px-4">Mobile / Email</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentsList.map((st) => (
                    <tr key={st.id}>
                      <td className="py-3 px-4 font-mono font-semibold text-[#102A43]">
                        {st.studentCode}
                      </td>
                      <td className="py-3 px-4 font-medium">{st.fullName}</td>
                      <td className="py-3 px-4">{st.courseName}</td>
                      <td className="py-3 px-4 tabular-nums">{st.academicSession}</td>
                      <td className="py-3 px-4 tabular-nums">
                        {st.mobile} · {st.email}
                      </td>
                      <td className="py-3 px-4 font-semibold text-emerald-700">
                        {st.enrollmentStatus}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. COURSES CMS */}
          {tab === 'courses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#102A43]">
                  Academic Programmes ({coursesList.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingCourse({
                      code: '',
                      name: '',
                      categoryId: courseCats[0]?.id || 1,
                      categorySlug: courseCats[0]?.slug || 'certificate',
                      duration: '',
                      shortDescription: '',
                      overview: '',
                      eligibility: 'Contact the Admission Office for updated details.',
                      admissionProcess: 'Contact the Admission Office for updated details.',
                      feeInfo: 'Contact the Admission Office for updated details.',
                      verificationNote: '',
                      isFeatured: true,
                      isPublished: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Programme
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coursesList.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs text-[#2563EB] font-semibold uppercase">
                        {c.categorySlug} · {c.duration}
                      </p>
                      <h3 className="font-display font-bold text-sm text-[#102A43] mt-1">
                        {c.name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {c.shortDescription}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className={c.isPublished ? 'text-emerald-700' : 'text-slate-400'}>
                        {c.isPublished ? 'Published' : 'Draft'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingCourse(c)}
                        className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Edit Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. FACULTY CMS */}
          {tab === 'faculty' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#102A43]">
                  Faculty Profiles ({facultyList.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingFaculty({
                      name: '',
                      designation: '',
                      department: 'Information Technology',
                      qualificationSummary: '',
                      experienceYears: 1,
                      experienceLabel: '1 Year',
                      bio: '',
                      photoUrl: '',
                      isPublished: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Faculty
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {facultyList.map((f) => (
                  <div key={f.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-sm text-[#102A43]">{f.name}</h3>
                        <p className="text-xs text-[#2563EB]">{f.designation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/faculty/${f.id}`, { method: 'DELETE' });
                          await loadTab('faculty');
                          await refreshData();
                          showToast('Faculty profile removed');
                        }}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600">
                      {f.qualificationSummary} · {f.experienceLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditingFaculty(f)}
                      className="text-xs font-semibold text-[#102A43] hover:text-[#2563EB] cursor-pointer"
                    >
                      Edit Profile
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. NEWS & NOTIFICATIONS CMS */}
          {tab === 'notices' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#102A43]">
                  Notices & Examination Updates ({noticesList.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingNotice({
                      title: '',
                      categoryId: noticeCats[0]?.id || 1,
                      categoryName: noticeCats[0]?.name || 'Admission Updates',
                      publishDate: new Date().toISOString().slice(0, 10),
                      expiryDate: '2027-12-31',
                      description: '',
                      attachmentUrl: '',
                      status: 'published',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Publish Notice
                </button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                {noticesList.map((n) => {
                  const expired = n.expiryDate < new Date().toISOString().slice(0, 10);
                  return (
                    <div
                      key={n.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-slate-500">
                          <span className="font-semibold text-[#2563EB]">{n.categoryName}</span> ·{' '}
                          {n.publishDate} → {n.expiryDate} ·{' '}
                          <span className={expired ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                            {expired ? 'Auto-Archived (Expired)' : n.status}
                          </span>
                        </p>
                        <p className="font-semibold text-sm text-[#102A43] mt-0.5">{n.title}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingNotice(n)}
                          className="font-semibold text-[#2563EB] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/notices/${n.id}`, { method: 'DELETE' });
                            await loadTab('notices');
                            await refreshData();
                            showToast('Notice deleted');
                          }}
                          className="text-red-600 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. GALLERY CMS */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await authFetch('/api/admin/gallery', {
                    method: 'POST',
                    body: JSON.stringify(newGallery),
                  });
                  setNewGallery({ title: '', category: 'Campus', imageUrl: '', caption: '' });
                  await loadTab('gallery');
                  await refreshData();
                  showToast('Gallery photo added');
                }}
                className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
              >
                <input
                  type="text"
                  required
                  placeholder="Photo Title *"
                  value={newGallery.title}
                  onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <select
                  value={newGallery.category}
                  onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Campus">Campus</option>
                  <option value="Labs">Labs</option>
                  <option value="Library">Library</option>
                  <option value="Classrooms">Classrooms</option>
                  <option value="Events">Events</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Image URL (/src/assets/images/... or https://...)"
                  value={newGallery.imageUrl}
                  onChange={(e) => setNewGallery({ ...newGallery, imageUrl: e.target.value })}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Add to Gallery
                </button>
                <input
                  type="text"
                  placeholder="Caption"
                  value={newGallery.caption}
                  onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                  className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {galleryList.map((g) => (
                  <div key={g.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <img
                      src={g.imageUrl}
                      alt={g.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#2563EB]">{g.category}</p>
                        <p className="font-semibold text-sm text-[#102A43]">{g.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                          await loadTab('gallery');
                          await refreshData();
                          showToast('Gallery item deleted');
                        }}
                        className="text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. TESTIMONIALS CMS */}
          {tab === 'testimonials' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#102A43]">
                  Student Testimonials ({testimonialsList.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingTestimonial({
                      studentName: '',
                      courseName: '',
                      quote: '',
                      photoUrl: '',
                      isApproved: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Testimonial
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {testimonialsList.map((t) => (
                  <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm text-[#102A43]">
                        {t.studentName} · <span className="text-[#2563EB]">{t.courseName}</span>
                      </p>
                      <span
                        className={`text-xs font-semibold ${
                          t.isApproved ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {t.isApproved ? 'Approved' : 'Hidden'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{t.quote}</p>
                    <div className="flex gap-3 pt-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setEditingTestimonial(t)}
                        className="font-semibold text-[#2563EB] cursor-pointer"
                      >
                        Edit / Approval
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                          await loadTab('testimonials');
                          await refreshData();
                          showToast('Testimonial deleted');
                        }}
                        className="text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. PLACEMENTS CMS */}
          {tab === 'placements' && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await authFetch('/api/admin/placements', {
                    method: 'POST',
                    body: JSON.stringify(newPlacement),
                  });
                  setNewPlacement({
                    title: '',
                    itemType: 'activity',
                    studentName: '',
                    courseName: '',
                    organisationRef: '',
                    summary: '',
                    isVerified: false,
                    isDemoData: true,
                  });
                  await loadTab('placements');
                  await refreshData();
                  showToast('Placement entry added');
                }}
                className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Title *"
                  value={newPlacement.title}
                  onChange={(e) => setNewPlacement({ ...newPlacement, title: e.target.value })}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <select
                  value={newPlacement.itemType}
                  onChange={(e) => setNewPlacement({ ...newPlacement, itemType: e.target.value })}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="activity">Placement Activity</option>
                  <option value="story">Alumni Success Story</option>
                  <option value="partner_note">Organisation Reference</option>
                </select>
                <input
                  type="text"
                  placeholder="Organisation / Reference"
                  value={newPlacement.organisationRef}
                  onChange={(e) =>
                    setNewPlacement({ ...newPlacement, organisationRef: e.target.value })
                  }
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Summary *"
                  value={newPlacement.summary}
                  onChange={(e) => setNewPlacement({ ...newPlacement, summary: e.target.value })}
                  className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Add Placement Record
                </button>
              </form>

              <div className="space-y-3">
                {placementsList.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#2563EB] uppercase">
                        {p.itemType} · {p.isVerified ? 'Verified' : 'Unverified / Demo'}
                      </p>
                      <p className="font-bold text-sm text-[#102A43]">{p.title}</p>
                      <p className="text-xs text-slate-600 mt-1">{p.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/placements/${p.id}`, { method: 'DELETE' });
                        await loadTab('placements');
                        await refreshData();
                      }}
                      className="text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. SCHOLARSHIPS CMS */}
          {tab === 'scholarships' && (
            <div className="space-y-4">
              {scholarshipsList.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-bold text-[#2563EB]">{s.benefitLabel}</p>
                    <p className="font-bold text-sm text-[#102A43]">{s.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{s.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await authFetch(`/api/admin/scholarships/${s.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ ...s, isActive: !s.isActive }),
                      });
                      await loadTab('scholarships');
                      await refreshData();
                      showToast('Scholarship visibility updated');
                    }}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    {s.isActive ? 'Active (Click to Pause)' : 'Paused (Click to Activate)'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 11. CONTACT MESSAGES */}
          {tab === 'messages' && (
            <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
              {messagesList.length === 0 ? (
                <p className="p-8 text-center text-xs text-slate-500">No contact messages yet.</p>
              ) : (
                messagesList.map((m) => (
                  <div key={m.id} className="p-4 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500">
                        <strong className="text-[#102A43]">{m.name}</strong> · {m.phone} ·{' '}
                        {m.email}
                      </p>
                      <p className="font-semibold text-sm text-[#102A43]">{m.subject}</p>
                      <p className="text-xs text-slate-600">{m.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-[#2563EB]">{m.status}</span>
                      {m.status !== 'Replied' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/messages/${m.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: 'Replied' }),
                            });
                            await loadTab('messages');
                            showToast('Marked as Replied');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#102A43] text-white text-xs cursor-pointer"
                        >
                          Mark Replied
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 12. WEBSITE CONTENT CMS */}
          {tab === 'content' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await authFetch('/api/admin/settings', {
                  method: 'PUT',
                  body: JSON.stringify({ settings: settingsForm }),
                });
                await refreshData();
                showToast('Website content published to live portal');
              }}
              className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-display font-bold text-base text-[#102A43]">
                  Live Website Content Editor
                </h2>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Save & Publish Changes
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(settingsForm).map(([key, val]) => (
                  <div key={key} className={val.length > 90 ? 'md:col-span-2' : ''}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {key.replace(/_/g, ' ')}
                    </label>
                    {val.length > 90 ? (
                      <textarea
                        rows={3}
                        value={val}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, [key]: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                      />
                    ) : (
                      <input
                        type="text"
                        value={val}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, [key]: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                      />
                    )}
                  </div>
                ))}
              </div>
            </form>
          )}

          {/* 13. REPORTS */}
          {tab === 'reports' && overview && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#102A43]">
                  Admission Funnel & Programme Reports
                </h2>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Full CSV Report
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-display font-bold text-sm text-[#102A43] mb-4">
                    Status Breakdown
                  </h3>
                  <StatusFunnelChart data={overview.statusDistribution} />
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-display font-bold text-sm text-[#102A43] mb-4">
                    Programme Enquiry Counts
                  </h3>
                  <CourseDemandChart data={overview.courseBreakdown} />
                </div>
              </div>
            </div>
          )}

          {/* 14. USER MANAGEMENT */}
          {tab === 'users' && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F7FB] text-slate-600">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-semibold text-[#102A43]">{u.name}</td>
                      <td className="py-3 px-4">{u.email}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.roleName}
                          onChange={async (e) => {
                            await authFetch(`/api/admin/users/${u.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ roleName: e.target.value }),
                            });
                            await loadTab('users');
                            showToast('User role updated');
                          }}
                          className="px-2 py-1 rounded border border-slate-300 bg-white"
                        >
                          <option value="admin">admin</option>
                          <option value="counsellor">counsellor</option>
                          <option value="editor">editor</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/users/${u.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isActive: !u.isActive }),
                            });
                            await loadTab('users');
                          }}
                          className={`font-semibold cursor-pointer ${
                            u.isActive ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 15. SETTINGS, SEO & AUDIT LOGS */}
          {tab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <h2 className="font-display font-bold text-sm text-[#102A43]">
                  SEO Metadata Management
                </h2>
                <div className="space-y-4">
                  {seoList.map((seo) => (
                    <div key={seo.id} className="p-4 rounded-lg bg-[#F4F7FB] border border-slate-200 space-y-2">
                      <p className="font-mono text-xs font-bold text-[#2563EB]">
                        /{seo.pageSlug}
                      </p>
                      <input
                        type="text"
                        value={seo.title}
                        onChange={(e) =>
                          setSeoList((list) =>
                            list.map((s) => (s.id === seo.id ? { ...s, title: e.target.value } : s))
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs rounded border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        value={seo.description}
                        onChange={(e) =>
                          setSeoList((list) =>
                            list.map((s) =>
                              s.id === seo.id ? { ...s, description: e.target.value } : s
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs rounded border border-slate-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/seo/${seo.id}`, {
                            method: 'PUT',
                            body: JSON.stringify(seo),
                          });
                          showToast(`Saved SEO for /${seo.pageSlug}`);
                        }}
                        className="px-3 py-1.5 rounded bg-[#102A43] text-white text-xs font-semibold cursor-pointer"
                      >
                        Save SEO Metadata
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {overview && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                  <h2 className="font-display font-bold text-sm text-[#102A43]">
                    Recent Administrative Audit Logs
                  </h2>
                  <div className="divide-y divide-slate-100 text-xs max-h-64 overflow-y-auto">
                    {overview.recentLogs.map((log) => (
                      <div key={log.id} className="py-2 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-mono font-semibold text-[#102A43]">
                            {log.action}
                          </span>{' '}
                          <span className="text-slate-600">
                            · {log.entityType} ({log.entityId}) · {log.details}
                          </span>
                        </div>
                        <span className="text-slate-400 shrink-0 tabular-nums">
                          {log.userEmail}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ENQUIRY CRM DETAIL & FOLLOW-UP DRAWER */}
      {selectedEnq && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex justify-end"
          onClick={() => setSelectedEnq(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#2563EB]">
                  {selectedEnq.enquiryCode}
                </p>
                <h2 className="font-display font-bold text-lg text-[#102A43]">
                  {selectedEnq.fullName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{selectedEnq.courseName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnq(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F4F7FB] p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 block">Father&rsquo;s Name</span>
                <span className="font-medium">{selectedEnq.fatherName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Mobile / WhatsApp</span>
                <span className="font-medium tabular-nums">{selectedEnq.mobile}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Email</span>
                <span className="font-medium break-all">{selectedEnq.email}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Qualification</span>
                <span className="font-medium">{selectedEnq.highestQualification}</span>
              </div>
            </div>

            <form onSubmit={saveEnquiryUpdate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Enquiry Status</label>
                <select
                  value={enqPatch.status}
                  onChange={(e) => setEnqPatch({ ...enqPatch, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Assign Counsellor
                  </label>
                  <select
                    value={enqPatch.assignedCounsellorName}
                    onChange={(e) =>
                      setEnqPatch({ ...enqPatch, assignedCounsellorName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {facultyList.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={enqPatch.followUpDate}
                    onChange={(e) => setEnqPatch({ ...enqPatch, followUpDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  value={enqPatch.internalNotes}
                  onChange={(e) => setEnqPatch({ ...enqPatch, internalNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Log New Follow-up Note
                </label>
                <input
                  type="text"
                  value={enqPatch.followUpNote}
                  onChange={(e) => setEnqPatch({ ...enqPatch, followUpNote: e.target.value })}
                  placeholder="e.g. Called student, scheduled campus visit..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white font-semibold cursor-pointer"
              >
                Save CRM Update
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <h3 className="font-display font-bold text-xs text-[#102A43]">
                Follow-up & Assignment History
              </h3>
              {enqHistory.followUps.length === 0 ? (
                <p className="text-xs text-slate-500">No follow-up logs recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {enqHistory.followUps.map((h) => (
                    <div key={h.id} className="p-3 rounded-lg bg-[#F4F7FB] text-xs">
                      <p className="font-semibold text-[#102A43]">
                        {h.statusAfter} · <span className="font-normal text-slate-500">{h.authorName}</span>
                      </p>
                      <p className="text-slate-600 mt-0.5">{h.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COURSE MODAL */}
      {editingCourse && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setEditingCourse(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (editingCourse.id) {
                await authFetch(`/api/admin/courses/${editingCourse.id}`, {
                  method: 'PUT',
                  body: JSON.stringify(editingCourse),
                });
              } else {
                await authFetch('/api/admin/courses', {
                  method: 'POST',
                  body: JSON.stringify(editingCourse),
                });
              }
              setEditingCourse(null);
              await loadTab('courses');
              await refreshData();
              showToast('Programme saved');
            }}
            className="w-full max-w-xl bg-white rounded-xl p-6 space-y-3 text-xs max-h-[85vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-base text-[#102A43]">
              {editingCourse.id ? 'Edit Academic Programme' : 'Add New Programme'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Course Code (e.g. BCA)"
                value={editingCourse.code || ''}
                onChange={(e) => setEditingCourse({ ...editingCourse, code: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Duration (e.g. 3 Years)"
                value={editingCourse.duration || ''}
                onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Full Programme Name"
              value={editingCourse.name || ''}
              onChange={(e) => setEditingCourse({ ...editingCourse, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            {!editingCourse.id && (
              <select
                value={editingCourse.categoryId || ''}
                onChange={(e) => {
                  const cat = courseCats.find((c) => c.id === Number(e.target.value));
                  setEditingCourse({
                    ...editingCourse,
                    categoryId: Number(e.target.value),
                    categorySlug: cat?.slug || 'certificate',
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {courseCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
            <textarea
              rows={2}
              placeholder="Short Description"
              value={editingCourse.shortDescription || ''}
              onChange={(e) =>
                setEditingCourse({ ...editingCourse, shortDescription: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <textarea
              rows={3}
              placeholder="Programme Overview"
              value={editingCourse.overview || ''}
              onChange={(e) => setEditingCourse({ ...editingCourse, overview: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="Eligibility"
              value={editingCourse.eligibility || ''}
              onChange={(e) => setEditingCourse({ ...editingCourse, eligibility: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="Fee Information"
              value={editingCourse.feeInfo || ''}
              onChange={(e) => setEditingCourse({ ...editingCourse, feeInfo: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold cursor-pointer"
              >
                Save Programme
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FACULTY MODAL */}
      {editingFaculty && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setEditingFaculty(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (editingFaculty.id) {
                await authFetch(`/api/admin/faculty/${editingFaculty.id}`, {
                  method: 'PUT',
                  body: JSON.stringify(editingFaculty),
                });
              } else {
                await authFetch('/api/admin/faculty', {
                  method: 'POST',
                  body: JSON.stringify(editingFaculty),
                });
              }
              setEditingFaculty(null);
              await loadTab('faculty');
              await refreshData();
              showToast('Faculty profile saved');
            }}
            className="w-full max-w-md bg-white rounded-xl p-6 space-y-3 text-xs"
          >
            <h3 className="font-display font-bold text-base text-[#102A43]">
              {editingFaculty.id ? 'Edit Faculty Profile' : 'Add Faculty Member'}
            </h3>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={editingFaculty.name || ''}
              onChange={(e) => setEditingFaculty({ ...editingFaculty, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              required
              placeholder="Designation"
              value={editingFaculty.designation || ''}
              onChange={(e) =>
                setEditingFaculty({ ...editingFaculty, designation: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="Qualifications (e.g. MCA, BCA, B.Ed.)"
              value={editingFaculty.qualificationSummary || ''}
              onChange={(e) =>
                setEditingFaculty({ ...editingFaculty, qualificationSummary: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="Experience Label (e.g. 12 Years)"
              value={editingFaculty.experienceLabel || ''}
              onChange={(e) =>
                setEditingFaculty({ ...editingFaculty, experienceLabel: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="Photo URL (optional)"
              value={editingFaculty.photoUrl || ''}
              onChange={(e) =>
                setEditingFaculty({ ...editingFaculty, photoUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <textarea
              rows={2}
              placeholder="Short Biography"
              value={editingFaculty.bio || ''}
              onChange={(e) => setEditingFaculty({ ...editingFaculty, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingFaculty(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold cursor-pointer"
              >
                Save Faculty
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NOTICE MODAL */}
      {editingNotice && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setEditingNotice(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (editingNotice.id) {
                await authFetch(`/api/admin/notices/${editingNotice.id}`, {
                  method: 'PUT',
                  body: JSON.stringify(editingNotice),
                });
              } else {
                await authFetch('/api/admin/notices', {
                  method: 'POST',
                  body: JSON.stringify(editingNotice),
                });
              }
              setEditingNotice(null);
              await loadTab('notices');
              await refreshData();
              showToast('Notice saved');
            }}
            className="w-full max-w-lg bg-white rounded-xl p-6 space-y-3 text-xs"
          >
            <h3 className="font-display font-bold text-base text-[#102A43]">
              {editingNotice.id ? 'Edit Notice' : 'Publish New Notice'}
            </h3>
            <input
              type="text"
              required
              placeholder="Notice Title"
              value={editingNotice.title || ''}
              onChange={(e) => setEditingNotice({ ...editingNotice, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editingNotice.categoryId || ''}
                onChange={(e) => {
                  const cat = noticeCats.find((c) => c.id === Number(e.target.value));
                  setEditingNotice({
                    ...editingNotice,
                    categoryId: Number(e.target.value),
                    categoryName: cat?.name || '',
                  });
                }}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {noticeCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={editingNotice.status || 'published'}
                onChange={(e) => setEditingNotice({ ...editingNotice, status: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">Publish Date</label>
                <input
                  type="date"
                  value={editingNotice.publishDate || ''}
                  onChange={(e) =>
                    setEditingNotice({ ...editingNotice, publishDate: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={editingNotice.expiryDate || ''}
                  onChange={(e) =>
                    setEditingNotice({ ...editingNotice, expiryDate: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
                />
              </div>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Notice Description"
              value={editingNotice.description || ''}
              onChange={(e) =>
                setEditingNotice({ ...editingNotice, description: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              placeholder="PDF Attachment URL (optional)"
              value={editingNotice.attachmentUrl || ''}
              onChange={(e) =>
                setEditingNotice({ ...editingNotice, attachmentUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingNotice(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold cursor-pointer"
              >
                Save Notice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TESTIMONIAL MODAL */}
      {editingTestimonial && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setEditingTestimonial(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (editingTestimonial.id) {
                await authFetch(`/api/admin/testimonials/${editingTestimonial.id}`, {
                  method: 'PUT',
                  body: JSON.stringify(editingTestimonial),
                });
              } else {
                await authFetch('/api/admin/testimonials', {
                  method: 'POST',
                  body: JSON.stringify(editingTestimonial),
                });
              }
              setEditingTestimonial(null);
              await loadTab('testimonials');
              await refreshData();
              showToast('Testimonial saved');
            }}
            className="w-full max-w-md bg-white rounded-xl p-6 space-y-3 text-xs"
          >
            <h3 className="font-display font-bold text-base text-[#102A43]">
              {editingTestimonial.id ? 'Edit Testimonial' : 'Add Testimonial'}
            </h3>
            <input
              type="text"
              required
              placeholder="Student Name"
              value={editingTestimonial.studentName || ''}
              onChange={(e) =>
                setEditingTestimonial({ ...editingTestimonial, studentName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <input
              type="text"
              required
              placeholder="Course (e.g. BCA / MBA / CCC)"
              value={editingTestimonial.courseName || ''}
              onChange={(e) =>
                setEditingTestimonial({ ...editingTestimonial, courseName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <textarea
              rows={3}
              required
              placeholder="Student Feedback Quote"
              value={editingTestimonial.quote || ''}
              onChange={(e) =>
                setEditingTestimonial({ ...editingTestimonial, quote: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editingTestimonial.isApproved !== false}
                onChange={(e) =>
                  setEditingTestimonial({ ...editingTestimonial, isApproved: e.target.checked })
                }
              />
              Approve for public homepage display
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTestimonial(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold cursor-pointer"
              >
                Save Testimonial
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
