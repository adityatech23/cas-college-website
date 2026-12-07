import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. roles
export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(), // 'admin', 'counsellor', 'editor'
  description: text('description').notNull(),
  permissions: jsonb('permissions').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. users
export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    name: text('name').notNull().default('CAS Staff'),
    roleId: integer('role_id').references(() => roles.id),
    roleName: text('role_name').notNull().default('admin'),
    isActive: boolean('is_active').notNull().default(true),
    lastLoginAt: timestamp('last_login_at').defaultNow(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('users_email_idx').on(table.email)]
);

// 3. course_categories
export const courseCategories = pgTable('course_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // 'undergraduate', 'postgraduate', 'diploma', 'certificate'
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 4. courses
export const courses = pgTable(
  'courses',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    code: text('code').notNull(),
    name: text('name').notNull(),
    categoryId: integer('category_id')
      .references(() => courseCategories.id)
      .notNull(),
    categorySlug: text('category_slug').notNull(),
    duration: text('duration').notNull(),
    shortDescription: text('short_description').notNull(),
    overview: text('overview').notNull(),
    eligibility: text('eligibility').notNull(),
    admissionProcess: text('admission_process').notNull(),
    curriculum: jsonb('curriculum').$type<string[]>().notNull().default([]),
    careerOpportunities: jsonb('career_opportunities').$type<string[]>().notNull().default([]),
    feeInfo: text('fee_info').notNull(),
    faqs: jsonb('faqs').$type<{ q: string; a: string }[]>().notNull().default([]),
    verificationNote: text('verification_note').notNull().default(''),
    isFeatured: boolean('is_featured').notNull().default(true),
    isPublished: boolean('is_published').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('courses_category_idx').on(table.categoryId)]
);

// 5. faculty
export const faculty = pgTable('faculty', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  designation: text('designation').notNull(),
  department: text('department').notNull().default('IT & Management'),
  qualificationSummary: text('qualification_summary').notNull().default(''),
  experienceYears: integer('experience_years').notNull().default(0),
  experienceLabel: text('experience_label').notNull(),
  bio: text('bio').notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 6. faculty_qualifications
export const facultyQualifications = pgTable('faculty_qualifications', {
  id: serial('id').primaryKey(),
  facultyId: integer('faculty_id')
    .references(() => faculty.id, { onDelete: 'cascade' })
    .notNull(),
  degree: text('degree').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 7. notice_categories
export const noticeCategories = pgTable('notice_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
});

// 8. notices
export const notices = pgTable(
  'notices',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    categoryId: integer('category_id')
      .references(() => noticeCategories.id)
      .notNull(),
    categoryName: text('category_name').notNull(),
    publishDate: text('publish_date').notNull(), // YYYY-MM-DD
    expiryDate: text('expiry_date').notNull(), // YYYY-MM-DD
    description: text('description').notNull(),
    attachmentUrl: text('attachment_url').notNull().default(''),
    status: text('status').notNull().default('published'), // 'published' | 'draft' | 'archived'
    isDemoData: boolean('is_demo_data').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('notices_status_idx').on(table.status)]
);

// 9. testimonials
export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  studentName: text('student_name').notNull(),
  courseName: text('course_name').notNull(),
  quote: text('quote').notNull(),
  photoUrl: text('photo_url').notNull().default(''),
  isApproved: boolean('is_approved').notNull().default(true),
  isDemoData: boolean('is_demo_data').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. gallery
export const gallery = pgTable('gallery', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(), // 'Campus' | 'Labs' | 'Library' | 'Classrooms' | 'Events'
  imageUrl: text('image_url').notNull(),
  caption: text('caption').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 11. placements
export const placements = pgTable('placements', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  itemType: text('item_type').notNull(), // 'activity' | 'story' | 'partner_note'
  studentName: text('student_name').notNull().default(''),
  courseName: text('course_name').notNull().default(''),
  organisationRef: text('organisation_ref').notNull().default(''),
  summary: text('summary').notNull(),
  isVerified: boolean('is_verified').notNull().default(false),
  isDemoData: boolean('is_demo_data').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 12. scholarships
export const scholarships = pgTable('scholarships', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  benefitLabel: text('benefit_label').notNull(),
  description: text('description').notNull(),
  documentsNote: text('documents_note').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 13. admission_enquiries
export const admissionEnquiries = pgTable(
  'admission_enquiries',
  {
    id: serial('id').primaryKey(),
    enquiryCode: text('enquiry_code').notNull().unique(),
    fullName: text('full_name').notNull(),
    fatherName: text('father_name').notNull(),
    motherName: text('mother_name').notNull().default(''),
    dob: text('dob').notNull().default(''),
    gender: text('gender').notNull().default(''),
    mobile: text('mobile').notNull(),
    whatsapp: text('whatsapp').notNull().default(''),
    email: text('email').notNull(),
    state: text('state').notNull().default('Uttar Pradesh'),
    district: text('district').notNull().default('Azamgarh'),
    fullAddress: text('full_address').notNull().default(''),
    highestQualification: text('highest_qualification').notNull(),
    institutionName: text('institution_name').notNull().default(''),
    boardUniversity: text('board_university').notNull().default(''),
    passingYear: text('passing_year').notNull().default(''),
    percentageCgpa: text('percentage_cgpa').notNull().default(''),
    courseId: integer('course_id').references(() => courses.id),
    courseName: text('course_name').notNull(),
    academicSession: text('academic_session').notNull().default('2027-28'),
    studyMode: text('study_mode').notNull().default('Regular'),
    preferredContactMethod: text('preferred_contact_method').notNull().default('Phone'),
    requestCounsellingCall: boolean('request_counselling_call').notNull().default(true),
    status: text('status').notNull().default('New'),
    assignedCounsellorId: integer('assigned_counsellor_id').references(() => users.id),
    assignedCounsellorName: text('assigned_counsellor_name').notNull().default('Unassigned'),
    followUpDate: text('follow_up_date').notNull().default(''),
    internalNotes: text('internal_notes').notNull().default(''),
    isDemoData: boolean('is_demo_data').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('enquiries_mobile_course_idx').on(table.mobile, table.courseName),
    index('enquiries_status_idx').on(table.status),
  ]
);

// 14. students
export const students = pgTable('students', {
  id: serial('id').primaryKey(),
  studentCode: text('student_code').notNull().unique(),
  enquiryId: integer('enquiry_id').references(() => admissionEnquiries.id),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  mobile: text('mobile').notNull(),
  courseId: integer('course_id').references(() => courses.id),
  courseName: text('course_name').notNull(),
  academicSession: text('academic_session').notNull().default('2027-28'),
  enrollmentStatus: text('enrollment_status').notNull().default('Provisional'),
  isDemoData: boolean('is_demo_data').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 15. admission_applications
export const admissionApplications = pgTable('admission_applications', {
  id: serial('id').primaryKey(),
  applicationCode: text('application_code').notNull().unique(),
  enquiryId: integer('enquiry_id').references(() => admissionEnquiries.id),
  studentId: integer('student_id').references(() => students.id),
  courseId: integer('course_id').references(() => courses.id),
  status: text('status').notNull().default('Submitted'),
  notes: text('notes').notNull().default(''),
  isDemoData: boolean('is_demo_data').notNull().default(true),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
});

// 16. contact_messages
export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('Unread'), // 'Unread' | 'Replied' | 'Archived'
  isDemoData: boolean('is_demo_data').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 17. follow_up_records
export const followUpRecords = pgTable('follow_up_records', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id')
    .references(() => admissionEnquiries.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id),
  authorName: text('author_name').notNull().default('CAS Admin'),
  note: text('note').notNull(),
  nextFollowUpDate: text('next_follow_up_date').notNull().default(''),
  statusAfter: text('status_after').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 18. counsellor_assignments
export const counsellorAssignments = pgTable('counsellor_assignments', {
  id: serial('id').primaryKey(),
  enquiryId: integer('enquiry_id')
    .references(() => admissionEnquiries.id, { onDelete: 'cascade' })
    .notNull(),
  counsellorUserId: integer('counsellor_user_id').references(() => users.id),
  counsellorName: text('counsellor_name').notNull(),
  assignedByEmail: text('assigned_by_email').notNull(),
  assignedAt: timestamp('assigned_at').defaultNow().notNull(),
});

// 19. notifications
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  type: text('type').notNull(), // 'enquiry' | 'contact' | 'follow_up' | 'system'
  title: text('title').notNull(),
  message: text('message').notNull(),
  channel: text('channel').notNull().default('in_app'),
  isRead: boolean('is_read').notNull().default(false),
  referenceId: text('reference_id').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 20. website_settings
export const websiteSettings = pgTable('website_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  groupName: text('group_name').notNull().default('general'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 21. seo_metadata
export const seoMetadata = pgTable('seo_metadata', {
  id: serial('id').primaryKey(),
  pageSlug: text('page_slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  keywords: text('keywords').notNull().default(''),
  ogTitle: text('og_title').notNull().default(''),
  ogDescription: text('og_description').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 22. audit_logs
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  userEmail: text('user_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull().default(''),
  details: text('details').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Drizzle Relations
export const usersRelations = relations(users, ({ one }) => ({
  role: one(roles, { fields: [users.roleId], references: [roles.id] }),
}));

export const coursesRelations = relations(courses, ({ one }) => ({
  category: one(courseCategories, {
    fields: [courses.categoryId],
    references: [courseCategories.id],
  }),
}));

export const facultyRelations = relations(faculty, ({ many }) => ({
  qualifications: many(facultyQualifications),
}));

export const facultyQualificationsRelations = relations(facultyQualifications, ({ one }) => ({
  member: one(faculty, {
    fields: [facultyQualifications.facultyId],
    references: [faculty.id],
  }),
}));

export const noticesRelations = relations(notices, ({ one }) => ({
  category: one(noticeCategories, {
    fields: [notices.categoryId],
    references: [noticeCategories.id],
  }),
}));

export const admissionEnquiriesRelations = relations(admissionEnquiries, ({ one, many }) => ({
  course: one(courses, {
    fields: [admissionEnquiries.courseId],
    references: [courses.id],
  }),
  followUps: many(followUpRecords),
  assignments: many(counsellorAssignments),
}));

export const followUpRecordsRelations = relations(followUpRecords, ({ one }) => ({
  enquiry: one(admissionEnquiries, {
    fields: [followUpRecords.enquiryId],
    references: [admissionEnquiries.id],
  }),
}));
