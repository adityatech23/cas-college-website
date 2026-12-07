export interface CourseCategory {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface CourseFaq {
  q: string;
  a: string;
}

export interface Course {
  id: number;
  slug: string;
  code: string;
  name: string;
  categoryId: number;
  categorySlug: string;
  duration: string;
  shortDescription: string;
  overview: string;
  eligibility: string;
  admissionProcess: string;
  curriculum: string[];
  careerOpportunities: string[];
  feeInfo: string;
  faqs: CourseFaq[];
  verificationNote: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface FacultyMember {
  id: number;
  slug: string;
  name: string;
  designation: string;
  department: string;
  qualificationSummary: string;
  experienceYears: number;
  experienceLabel: string;
  bio: string;
  photoUrl: string;
  isPublished: boolean;
  sortOrder: number;
  qualifications?: string[];
}

export interface NoticeCategory {
  id: number;
  slug: string;
  name: string;
}

export interface Notice {
  id: number;
  title: string;
  categoryId: number;
  categoryName: string;
  publishDate: string;
  expiryDate: string;
  description: string;
  attachmentUrl: string;
  status: string;
  isDemoData: boolean;
}

export interface Testimonial {
  id: number;
  studentName: string;
  courseName: string;
  quote: string;
  photoUrl: string;
  isApproved: boolean;
  isDemoData: boolean;
  sortOrder: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  caption: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface PlacementItem {
  id: number;
  title: string;
  itemType: string;
  studentName: string;
  courseName: string;
  organisationRef: string;
  summary: string;
  isVerified: boolean;
  isDemoData: boolean;
}

export interface Scholarship {
  id: number;
  title: string;
  benefitLabel: string;
  description: string;
  documentsNote: string;
  isActive: boolean;
  sortOrder: number;
}

export interface SeoMetadataItem {
  id: number;
  pageSlug: string;
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
}

export interface BootstrapData {
  categories: CourseCategory[];
  courses: Course[];
  faculty: FacultyMember[];
  noticeCategories: NoticeCategory[];
  activeNotices: Notice[];
  archivedNotices: Notice[];
  testimonials: Testimonial[];
  gallery: GalleryItem[];
  placements: PlacementItem[];
  scholarships: Scholarship[];
  settings: Record<string, string>;
  seo: SeoMetadataItem[];
}

export interface AdmissionEnquiry {
  id: number;
  enquiryCode: string;
  fullName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: string;
  mobile: string;
  whatsapp: string;
  email: string;
  state: string;
  district: string;
  fullAddress: string;
  highestQualification: string;
  institutionName: string;
  boardUniversity: string;
  passingYear: string;
  percentageCgpa: string;
  courseId: number | null;
  courseName: string;
  academicSession: string;
  studyMode: string;
  preferredContactMethod: string;
  requestCounsellingCall: boolean;
  status: string;
  assignedCounsellorName: string;
  followUpDate: string;
  internalNotes: string;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverviewData {
  kpis: {
    totalEnquiries: number;
    newEnquiries: number;
    pendingFollowUps: number;
    contactedStudents: number;
    interestedStudents: number;
    convertedAdmissions: number;
    conversionRate: number;
    totalCourses: number;
    publishedNotices: number;
    unreadMessages: number;
    totalStudents: number;
  };
  statusDistribution: { status: string; count: number }[];
  courseBreakdown: { course: string; count: number }[];
  dailyTrend: { date: string; count: number }[];
  notifications: {
    id: number;
    type: string;
    title: string;
    message: string;
    channel: string;
    isRead: boolean;
    referenceId: string;
    createdAt: string;
  }[];
  recentLogs: {
    id: number;
    userEmail: string;
    action: string;
    entityType: string;
    entityId: string;
    details: string;
    createdAt: string;
  }[];
  integrations: {
    databaseConnected: boolean;
    emailSmtpConfigured: boolean;
    whatsappApiConfigured: boolean;
    ga4Configured: boolean;
  };
}
