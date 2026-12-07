import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { and, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  admissionApplications,
  admissionEnquiries,
  auditLogs,
  contactMessages,
  counsellorAssignments,
  courseCategories,
  courses,
  faculty,
  facultyQualifications,
  followUpRecords,
  gallery,
  getPublicBootstrapData,
  logAuditEvent,
  noticeCategories,
  notices,
  notifications,
  placements,
  roles,
  scholarships,
  seoMetadata,
  students,
  testimonials,
  users,
  websiteSettings,
} from './src/db/queries.ts';
import { type AuthRequest, requireAuth } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '2mb' }));

// Simple in-memory rate limiter for public lead forms
const rateBuckets: Record<string, { count: number; resetAt: number }> = {};
function checkRateLimit(ip: string, maxRequests = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBuckets[ip];
  if (!entry || now > entry.resetAt) {
    rateBuckets[ip] = { count: 1, resetAt: now + windowMs };
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function cleanStr(val: unknown, maxLen = 1000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

const VALID_ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Interested',
  'Follow-up Required',
  'Application Submitted',
  'Admission Confirmed',
  'Not Interested',
];

// ============================================================================
// SEO: SITEMAP & ROBOTS.TXT
// ============================================================================
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain');
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const publishedCourses = await db
      .select({ slug: courses.slug })
      .from(courses)
      .where(eq(courses.isPublished, true));

    const staticPaths = [
      '/',
      '/about',
      '/vision-mission',
      '/institutional-profile',
      '/courses',
      '/admissions',
      '/admission-enquiry',
      '/faculty',
      '/campus',
      '/placements',
      '/student-corner',
      '/gallery',
      '/scholarships',
      '/contact',
      '/privacy-policy',
      '/terms-and-conditions',
    ];

    const urls = [
      ...staticPaths.map((p) => `${baseUrl}${p}`),
      ...publishedCourses.map((c) => `${baseUrl}/courses/${c.slug}`),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u}</loc>
    <changefreq>weekly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml');
    res.send(xml);
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    res.status(500).send('Unable to generate sitemap');
  }
});

// ============================================================================
// PUBLIC API ROUTES
// ============================================================================
app.get('/api/public/bootstrap', async (_req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const data = await getPublicBootstrapData();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load portal data' });
  }
});

app.get('/api/public/courses/:slug', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const slug = cleanStr(req.params.slug, 100);
    const rows = await db
      .select()
      .from(courses)
      .where(and(eq(courses.slug, slug), eq(courses.isPublished, true)))
      .limit(1);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to load course details' });
  }
});

app.get('/api/public/enquiries/track', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const code = cleanStr(req.query.code, 40).toUpperCase();
    const mobile = cleanStr(req.query.mobile, 15).replace(/\D/g, '').slice(-10);

    if (!code || mobile.length !== 10) {
      return res.status(400).json({ error: 'Enter a valid Enquiry ID and 10-digit mobile number.' });
    }

    const rows = await db
      .select({
        enquiryCode: admissionEnquiries.enquiryCode,
        fullName: admissionEnquiries.fullName,
        courseName: admissionEnquiries.courseName,
        academicSession: admissionEnquiries.academicSession,
        status: admissionEnquiries.status,
        assignedCounsellorName: admissionEnquiries.assignedCounsellorName,
        followUpDate: admissionEnquiries.followUpDate,
        createdAt: admissionEnquiries.createdAt,
      })
      .from(admissionEnquiries)
      .where(
        and(
          eq(admissionEnquiries.enquiryCode, code),
          eq(admissionEnquiries.mobile, mobile)
        )
      )
      .limit(1);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No matching enquiry record found.' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to look up enquiry status' });
  }
});

app.post('/api/public/enquiries', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip, 15, 60_000)) {
      return res.status(429).json({ error: 'Too many submissions. Please wait a minute and try again.' });
    }

    const body = req.body || {};
    // Honeypot anti-spam trap
    if (cleanStr(body.websiteHp, 50)) {
      return res.status(400).json({ error: 'Invalid submission detected.' });
    }

    const fullName = cleanStr(body.fullName, 120);
    const fatherName = cleanStr(body.fatherName, 120);
    const motherName = cleanStr(body.motherName, 120);
    const dob = cleanStr(body.dob, 20);
    const gender = cleanStr(body.gender, 30);
    const mobileRaw = cleanStr(body.mobile, 20).replace(/\D/g, '');
    const mobile = mobileRaw.length > 10 ? mobileRaw.slice(-10) : mobileRaw;
    const whatsappRaw = cleanStr(body.whatsapp, 20).replace(/\D/g, '');
    const whatsapp = whatsappRaw.length > 10 ? whatsappRaw.slice(-10) : whatsappRaw || mobile;
    const email = cleanStr(body.email, 160).toLowerCase();
    const state = cleanStr(body.state, 80) || 'Uttar Pradesh';
    const district = cleanStr(body.district, 80) || 'Azamgarh';
    const fullAddress = cleanStr(body.fullAddress, 400);
    const highestQualification = cleanStr(body.highestQualification, 120);
    const institutionName = cleanStr(body.institutionName, 160);
    const boardUniversity = cleanStr(body.boardUniversity, 120);
    const passingYear = cleanStr(body.passingYear, 10);
    const percentageCgpa = cleanStr(body.percentageCgpa, 20);
    const courseId = typeof body.courseId === 'number' ? body.courseId : null;
    const courseName = cleanStr(body.courseName, 160);
    const academicSession = cleanStr(body.academicSession, 20) || '2027-28';
    const studyMode = cleanStr(body.studyMode, 40) || 'Regular';
    const preferredContactMethod = cleanStr(body.preferredContactMethod, 40) || 'Phone';
    const requestCounsellingCall = Boolean(body.requestCounsellingCall);
    const declarationAccepted = Boolean(body.declarationAccepted);

    if (!fullName || !fatherName || !highestQualification || !courseName) {
      return res.status(400).json({
        error: 'Please complete all required personal, educational, and course selection fields.',
      });
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        error: 'Please enter a valid 10-digit Indian mobile number.',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }
    if (!declarationAccepted) {
      return res.status(400).json({
        error: 'Please accept the declaration before submitting your enquiry.',
      });
    }

    // Duplicate enquiry detection (same mobile + courseName + academicSession)
    const duplicate = await db
      .select({
        enquiryCode: admissionEnquiries.enquiryCode,
        status: admissionEnquiries.status,
      })
      .from(admissionEnquiries)
      .where(
        and(
          eq(admissionEnquiries.mobile, mobile),
          eq(admissionEnquiries.courseName, courseName),
          eq(admissionEnquiries.academicSession, academicSession)
        )
      )
      .limit(1);

    if (duplicate.length > 0) {
      return res.status(409).json({
        error: `An admission enquiry for ${courseName} with mobile ${mobile} already exists (Enquiry ID: ${duplicate[0].enquiryCode}, Status: ${duplicate[0].status}).`,
        existingEnquiryCode: duplicate[0].enquiryCode,
      });
    }

    // Generate sequential CAS2027-XXXX ID
    const latest = await db
      .select({ id: admissionEnquiries.id })
      .from(admissionEnquiries)
      .orderBy(desc(admissionEnquiries.id))
      .limit(1);
    const nextNumber = (latest[0]?.id ?? 0) + 1;
    const enquiryCode = `CAS2027-${String(nextNumber).padStart(4, '0')}`;

    const [created] = await db
      .insert(admissionEnquiries)
      .values({
        enquiryCode,
        fullName,
        fatherName,
        motherName,
        dob,
        gender,
        mobile,
        whatsapp,
        email,
        state,
        district,
        fullAddress,
        highestQualification,
        institutionName,
        boardUniversity,
        passingYear,
        percentageCgpa,
        courseId,
        courseName,
        academicSession,
        studyMode,
        preferredContactMethod,
        requestCounsellingCall,
        status: 'New',
        assignedCounsellorName: 'Unassigned',
        isDemoData: false,
      })
      .returning();

    const emailConfigured = Boolean(process.env.SMTP_HOST);
    const whatsappConfigured = Boolean(process.env.WHATSAPP_API_TOKEN);

    await db.insert(notifications).values({
      type: 'enquiry',
      title: `New Enquiry ${enquiryCode}`,
      message: `${fullName} submitted an online enquiry for ${courseName}.`,
      channel: emailConfigured ? 'email_queued' : 'in_app',
      isRead: false,
      referenceId: enquiryCode,
    });

    res.status(201).json({
      enquiryCode: created.enquiryCode,
      fullName: created.fullName,
      courseName: created.courseName,
      academicSession: created.academicSession,
      createdAt: created.createdAt,
      notificationStatus: {
        inAppSaved: true,
        emailConfigured,
        whatsappConfigured,
      },
    });
  } catch (error: any) {
    console.error('Enquiry submission error:', error);
    res.status(500).json({ error: 'Unable to save admission enquiry. Please try again.' });
  }
});

app.post('/api/public/contact', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip, 15, 60_000)) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    }
    const body = req.body || {};
    const name = cleanStr(body.name, 120);
    const email = cleanStr(body.email, 160).toLowerCase();
    const phone = cleanStr(body.phone, 20).replace(/\D/g, '').slice(-10);
    const subject = cleanStr(body.subject, 160);
    const message = cleanStr(body.message, 2000);

    if (!name || !email || !phone || !subject || !message) {
      return res.status(400).json({ error: 'All contact form fields are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name,
        email,
        phone,
        subject,
        message,
        status: 'Unread',
        isDemoData: false,
      })
      .returning();

    await db.insert(notifications).values({
      type: 'contact',
      title: `New Contact Message from ${name}`,
      message: `Subject: ${subject}`,
      channel: 'in_app',
      isRead: false,
      referenceId: String(created.id),
    });

    res.status(201).json({ id: created.id, message: 'Message received by CAS Administration.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit contact message' });
  }
});

// ============================================================================
// PROTECTED ADMIN API ROUTES (Firebase Auth Verified)
// ============================================================================
app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res: Response) => {
  res.json({ user: req.dbUser });
});

app.get('/api/admin/overview', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const [allEnquiries, allCourses, allNotices, allMessages, allNotifications, allLogs, allStudents] =
      await Promise.all([
        db.select().from(admissionEnquiries).orderBy(desc(admissionEnquiries.createdAt)),
        db.select().from(courses),
        db.select().from(notices),
        db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
        db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(25),
        db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(30),
        db.select().from(students).orderBy(desc(students.createdAt)),
      ]);

    const totalEnquiries = allEnquiries.length;
    const newEnquiries = allEnquiries.filter((e) => e.status === 'New').length;
    const pendingFollowUps = allEnquiries.filter(
      (e) => e.status === 'Follow-up Required' || Boolean(e.followUpDate)
    ).length;
    const contactedStudents = allEnquiries.filter((e) => e.status === 'Contacted').length;
    const interestedStudents = allEnquiries.filter((e) => e.status === 'Interested').length;
    const convertedAdmissions = allEnquiries.filter(
      (e) => e.status === 'Admission Confirmed'
    ).length;
    const conversionRate =
      totalEnquiries > 0 ? Number(((convertedAdmissions / totalEnquiries) * 100).toFixed(1)) : 0;

    // Status distribution
    const statusMap: Record<string, number> = {};
    for (const st of VALID_ENQUIRY_STATUSES) statusMap[st] = 0;
    for (const e of allEnquiries) {
      statusMap[e.status] = (statusMap[e.status] ?? 0) + 1;
    }

    // Course demand distribution
    const courseCountMap: Record<string, number> = {};
    for (const e of allEnquiries) {
      const label = e.courseName.split('(')[1]?.replace(')', '') || e.courseName;
      courseCountMap[label] = (courseCountMap[label] ?? 0) + 1;
    }
    const courseBreakdown = Object.entries(courseCountMap)
      .map(([course, count]) => ({ course, count }))
      .sort((a, b) => b.count - a.count);

    // Date trend
    const dateMap: Record<string, number> = {};
    for (const e of allEnquiries) {
      const day = new Date(e.createdAt).toISOString().slice(0, 10);
      dateMap[day] = (dateMap[day] ?? 0) + 1;
    }
    const dailyTrend = Object.entries(dateMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    res.json({
      kpis: {
        totalEnquiries,
        newEnquiries,
        pendingFollowUps,
        contactedStudents,
        interestedStudents,
        convertedAdmissions,
        conversionRate,
        totalCourses: allCourses.length,
        publishedNotices: allNotices.filter((n) => n.status === 'published').length,
        unreadMessages: allMessages.filter((m) => m.status === 'Unread').length,
        totalStudents: allStudents.length,
      },
      statusDistribution: Object.entries(statusMap).map(([status, count]) => ({
        status,
        count,
      })),
      courseBreakdown,
      dailyTrend,
      notifications: allNotifications,
      recentLogs: allLogs,
      integrations: {
        databaseConnected: true,
        emailSmtpConfigured: Boolean(process.env.SMTP_HOST),
        whatsappApiConfigured: Boolean(process.env.WHATSAPP_API_TOKEN),
        ga4Configured: Boolean(process.env.GA4_MEASUREMENT_ID),
      },
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Failed to load dashboard overview' });
  }
});

// --- Enquiries CRM ---
app.get('/api/admin/enquiries', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const search = cleanStr(req.query.search, 100);
    const status = cleanStr(req.query.status, 50);
    const course = cleanStr(req.query.course, 160);
    const dateFrom = cleanStr(req.query.dateFrom, 20);
    const dateTo = cleanStr(req.query.dateTo, 20);

    const conditions = [];
    if (status && status !== 'All') {
      conditions.push(eq(admissionEnquiries.status, status));
    }
    if (course && course !== 'All') {
      conditions.push(eq(admissionEnquiries.courseName, course));
    }
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(admissionEnquiries.enquiryCode, pattern),
          ilike(admissionEnquiries.fullName, pattern),
          ilike(admissionEnquiries.mobile, pattern),
          ilike(admissionEnquiries.email, pattern),
          ilike(admissionEnquiries.courseName, pattern)
        )
      );
    }

    let rows = await db
      .select()
      .from(admissionEnquiries)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(admissionEnquiries.createdAt));

    if (dateFrom) {
      rows = rows.filter((r) => new Date(r.createdAt).toISOString().slice(0, 10) >= dateFrom);
    }
    if (dateTo) {
      rows = rows.filter((r) => new Date(r.createdAt).toISOString().slice(0, 10) <= dateTo);
    }

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load enquiries' });
  }
});

app.get('/api/admin/enquiries/export', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(admissionEnquiries)
      .orderBy(desc(admissionEnquiries.createdAt));

    const header = [
      'Enquiry ID',
      'Full Name',
      'Father Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'Course',
      'Qualification',
      'Status',
      'Assigned Counsellor',
      'Follow-up Date',
      'Demo Record',
      'Created At',
    ].join(',');

    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };

    const lines = rows.map((r) =>
      [
        r.enquiryCode,
        r.fullName,
        r.fatherName,
        r.mobile,
        r.whatsapp,
        r.email,
        r.courseName,
        r.highestQualification,
        r.status,
        r.assignedCounsellorName,
        r.followUpDate,
        r.isDemoData ? 'Yes (Demo Data)' : 'No',
        new Date(r.createdAt).toISOString(),
      ]
        .map(escapeCsv)
        .join(',')
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="cas-admission-enquiries.csv"');
    res.send([header, ...lines].join('\n'));
  } catch (error) {
    res.status(500).json({ error: 'Failed to export enquiries' });
  }
});

app.get('/api/admin/enquiries/:id/history', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid enquiry ID' });

    const [followUps, assignments] = await Promise.all([
      db
        .select()
        .from(followUpRecords)
        .where(eq(followUpRecords.enquiryId, id))
        .orderBy(desc(followUpRecords.createdAt)),
      db
        .select()
        .from(counsellorAssignments)
        .where(eq(counsellorAssignments.enquiryId, id))
        .orderBy(desc(counsellorAssignments.assignedAt)),
    ]);

    res.json({ followUps, assignments });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load enquiry history' });
  }
});

app.patch('/api/admin/enquiries/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid enquiry ID' });

    const existingRows = await db
      .select()
      .from(admissionEnquiries)
      .where(eq(admissionEnquiries.id, id))
      .limit(1);

    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }
    const existing = existingRows[0];

    const body = req.body || {};
    const status = cleanStr(body.status, 50) || existing.status;
    if (!VALID_ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid enquiry status' });
    }

    const assignedCounsellorName =
      cleanStr(body.assignedCounsellorName, 120) || existing.assignedCounsellorName;
    const followUpDate =
      body.followUpDate !== undefined ? cleanStr(body.followUpDate, 20) : existing.followUpDate;
    const internalNotes =
      body.internalNotes !== undefined ? cleanStr(body.internalNotes, 2000) : existing.internalNotes;
    const followUpNote = cleanStr(body.followUpNote, 1000);

    const [updated] = await db
      .update(admissionEnquiries)
      .set({
        status,
        assignedCounsellorName,
        followUpDate,
        internalNotes,
        updatedAt: new Date(),
      })
      .where(eq(admissionEnquiries.id, id))
      .returning();

    if (assignedCounsellorName !== existing.assignedCounsellorName) {
      await db.insert(counsellorAssignments).values({
        enquiryId: id,
        counsellorName: assignedCounsellorName,
        assignedByEmail: req.dbUser?.email || 'admin',
      });
    }

    if (followUpNote || status !== existing.status) {
      await db.insert(followUpRecords).values({
        enquiryId: id,
        userId: req.dbUser?.id ?? null,
        authorName: req.dbUser?.name || req.dbUser?.email || 'CAS Admin',
        note: followUpNote || `Status updated from ${existing.status} to ${status}.`,
        nextFollowUpDate: followUpDate,
        statusAfter: status,
      });
    }

    // Automatically convert to Student + Admission Application when confirmed
    if (status === 'Admission Confirmed' && existing.status !== 'Admission Confirmed') {
      const existingStudent = await db
        .select()
        .from(students)
        .where(eq(students.enquiryId, id))
        .limit(1);

      if (existingStudent.length === 0) {
        const studentCode = `CAS-STU-${existing.enquiryCode.replace('CAS', '')}`;
        const [newStudent] = await db
          .insert(students)
          .values({
            studentCode,
            enquiryId: id,
            fullName: existing.fullName,
            email: existing.email,
            mobile: existing.mobile,
            courseId: existing.courseId,
            courseName: existing.courseName,
            academicSession: existing.academicSession,
            enrollmentStatus: existing.isDemoData ? 'Confirmed (Demo Data)' : 'Confirmed',
            isDemoData: existing.isDemoData,
          })
          .returning();

        await db.insert(admissionApplications).values({
          applicationCode: `APP-${existing.enquiryCode.replace('CAS', '')}`,
          enquiryId: id,
          studentId: newStudent.id,
          courseId: existing.courseId,
          status: 'Approved',
          notes: 'Converted via CAS Admission CRM',
          isDemoData: existing.isDemoData,
        });
      }
    }

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'UPDATE_ENQUIRY',
      entityType: 'admission_enquiries',
      entityId: existing.enquiryCode,
      details: `Status=${status}, Counsellor=${assignedCounsellorName}`,
    });

    res.json(updated);
  } catch (error) {
    console.error('Update enquiry failed:', error);
    res.status(500).json({ error: 'Failed to update enquiry' });
  }
});

// --- Students ---
app.get('/api/admin/students', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(students).orderBy(desc(students.createdAt));
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load students' });
  }
});

// --- Courses CMS ---
app.get('/api/admin/courses', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    await ensureSeeded();
    const [allCourses, cats] = await Promise.all([
      db.select().from(courses).orderBy(courses.sortOrder),
      db.select().from(courseCategories).orderBy(courseCategories.sortOrder),
    ]);
    res.json({ courses: allCourses, categories: cats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load courses' });
  }
});

app.post('/api/admin/courses', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const name = cleanStr(b.name, 160);
    const code = cleanStr(b.code, 30);
    const slug =
      cleanStr(b.slug, 100) ||
      code.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const categoryId = Number(b.categoryId);
    const categorySlug = cleanStr(b.categorySlug, 50) || 'certificate';
    const duration = cleanStr(b.duration, 80);

    if (!name || !code || !slug || !Number.isInteger(categoryId) || !duration) {
      return res.status(400).json({ error: 'Course name, code, category, and duration are required.' });
    }

    const [created] = await db
      .insert(courses)
      .values({
        slug,
        code,
        name,
        categoryId,
        categorySlug,
        duration,
        shortDescription: cleanStr(b.shortDescription, 400) || 'Information to be updated by CAS Administration.',
        overview: cleanStr(b.overview, 2000) || 'Information to be updated by CAS Administration.',
        eligibility: cleanStr(b.eligibility, 400) || 'Contact the Admission Office for updated details.',
        admissionProcess: cleanStr(b.admissionProcess, 600) || 'Contact the Admission Office for updated details.',
        curriculum: Array.isArray(b.curriculum) ? b.curriculum : [],
        careerOpportunities: Array.isArray(b.careerOpportunities) ? b.careerOpportunities : [],
        feeInfo: cleanStr(b.feeInfo, 400) || 'Contact the Admission Office for updated details.',
        faqs: Array.isArray(b.faqs) ? b.faqs : [],
        verificationNote: cleanStr(b.verificationNote, 300),
        isFeatured: Boolean(b.isFeatured),
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder) || 20,
      })
      .returning();

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'CREATE_COURSE',
      entityType: 'courses',
      entityId: created.slug,
      details: created.name,
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create course' });
  }
});

app.put('/api/admin/courses/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid course ID' });
    const b = req.body || {};

    const [updated] = await db
      .update(courses)
      .set({
        name: cleanStr(b.name, 160),
        code: cleanStr(b.code, 30),
        duration: cleanStr(b.duration, 80),
        shortDescription: cleanStr(b.shortDescription, 400),
        overview: cleanStr(b.overview, 2000),
        eligibility: cleanStr(b.eligibility, 400),
        admissionProcess: cleanStr(b.admissionProcess, 600),
        curriculum: Array.isArray(b.curriculum) ? b.curriculum : [],
        careerOpportunities: Array.isArray(b.careerOpportunities) ? b.careerOpportunities : [],
        feeInfo: cleanStr(b.feeInfo, 400),
        verificationNote: cleanStr(b.verificationNote, 300),
        isFeatured: Boolean(b.isFeatured),
        isPublished: Boolean(b.isPublished),
        updatedAt: new Date(),
      })
      .where(eq(courses.id, id))
      .returning();

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'UPDATE_COURSE',
      entityType: 'courses',
      entityId: String(id),
      details: updated?.name || '',
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// --- Faculty CMS ---
app.get('/api/admin/faculty', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(faculty).orderBy(faculty.sortOrder);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load faculty' });
  }
});

app.post('/api/admin/faculty', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const name = cleanStr(b.name, 120);
    const designation = cleanStr(b.designation, 120);
    if (!name || !designation) {
      return res.status(400).json({ error: 'Name and designation are required.' });
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const expYears = Number(b.experienceYears) || 0;
    const [created] = await db
      .insert(faculty)
      .values({
        slug,
        name,
        designation,
        department: cleanStr(b.department, 100) || 'IT & Management',
        qualificationSummary: cleanStr(b.qualificationSummary, 200) || 'Information to be updated by CAS Administration',
        experienceYears: expYears,
        experienceLabel: cleanStr(b.experienceLabel, 40) || `${expYears} Years`,
        bio: cleanStr(b.bio, 600),
        photoUrl: cleanStr(b.photoUrl, 500),
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder) || 20,
      })
      .returning();

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'CREATE_FACULTY',
      entityType: 'faculty',
      entityId: String(created.id),
      details: created.name,
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create faculty member' });
  }
});

app.put('/api/admin/faculty/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid faculty ID' });
    const b = req.body || {};
    const [updated] = await db
      .update(faculty)
      .set({
        name: cleanStr(b.name, 120),
        designation: cleanStr(b.designation, 120),
        department: cleanStr(b.department, 100),
        qualificationSummary: cleanStr(b.qualificationSummary, 200),
        experienceYears: Number(b.experienceYears) || 0,
        experienceLabel: cleanStr(b.experienceLabel, 40),
        bio: cleanStr(b.bio, 600),
        photoUrl: cleanStr(b.photoUrl, 500),
        isPublished: Boolean(b.isPublished),
        updatedAt: new Date(),
      })
      .where(eq(faculty.id, id))
      .returning();

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'UPDATE_FACULTY',
      entityType: 'faculty',
      entityId: String(id),
      details: updated?.name || '',
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update faculty profile' });
  }
});

app.delete('/api/admin/faculty/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid faculty ID' });
    await db.delete(faculty).where(eq(faculty.id, id));
    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'DELETE_FACULTY',
      entityType: 'faculty',
      entityId: String(id),
    });
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete faculty member' });
  }
});

// --- Notices & Announcements CMS ---
app.get('/api/admin/notices', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const [allNotices, cats] = await Promise.all([
      db.select().from(notices).orderBy(desc(notices.publishDate)),
      db.select().from(noticeCategories),
    ]);
    res.json({ notices: allNotices, categories: cats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load notices' });
  }
});

app.post('/api/admin/notices', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const title = cleanStr(b.title, 200);
    const categoryId = Number(b.categoryId);
    const categoryName = cleanStr(b.categoryName, 100);
    const publishDate = cleanStr(b.publishDate, 20) || new Date().toISOString().slice(0, 10);
    const expiryDate = cleanStr(b.expiryDate, 20) || '2027-12-31';
    const description = cleanStr(b.description, 2000);
    const attachmentUrl = cleanStr(b.attachmentUrl, 500);
    const status = cleanStr(b.status, 20) || 'published';

    if (!title || !Number.isInteger(categoryId) || !description) {
      return res.status(400).json({ error: 'Title, category, and description are required.' });
    }

    const [created] = await db
      .insert(notices)
      .values({
        title,
        categoryId,
        categoryName,
        publishDate,
        expiryDate,
        description,
        attachmentUrl,
        status,
        isDemoData: Boolean(b.isDemoData),
      })
      .returning();

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'CREATE_NOTICE',
      entityType: 'notices',
      entityId: String(created.id),
      details: created.title,
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create notice' });
  }
});

app.put('/api/admin/notices/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid notice ID' });
    const b = req.body || {};
    const [updated] = await db
      .update(notices)
      .set({
        title: cleanStr(b.title, 200),
        categoryId: Number(b.categoryId),
        categoryName: cleanStr(b.categoryName, 100),
        publishDate: cleanStr(b.publishDate, 20),
        expiryDate: cleanStr(b.expiryDate, 20),
        description: cleanStr(b.description, 2000),
        attachmentUrl: cleanStr(b.attachmentUrl, 500),
        status: cleanStr(b.status, 20),
        updatedAt: new Date(),
      })
      .where(eq(notices.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update notice' });
  }
});

app.delete('/api/admin/notices/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid notice ID' });
    await db.delete(notices).where(eq(notices.id, id));
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete notice' });
  }
});

// --- Testimonials CMS ---
app.get('/api/admin/testimonials', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(testimonials).orderBy(testimonials.sortOrder);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load testimonials' });
  }
});

app.post('/api/admin/testimonials', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const studentName = cleanStr(b.studentName, 120);
    const courseName = cleanStr(b.courseName, 80);
    const quote = cleanStr(b.quote, 1000);
    if (!studentName || !courseName || !quote) {
      return res.status(400).json({ error: 'Student name, course, and quote are required.' });
    }
    const [created] = await db
      .insert(testimonials)
      .values({
        studentName,
        courseName,
        quote,
        photoUrl: cleanStr(b.photoUrl, 500),
        isApproved: b.isApproved !== false,
        isDemoData: Boolean(b.isDemoData),
        sortOrder: Number(b.sortOrder) || 10,
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add testimonial' });
  }
});

app.put('/api/admin/testimonials/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid testimonial ID' });
    const b = req.body || {};
    const [updated] = await db
      .update(testimonials)
      .set({
        studentName: cleanStr(b.studentName, 120),
        courseName: cleanStr(b.courseName, 80),
        quote: cleanStr(b.quote, 1000),
        photoUrl: cleanStr(b.photoUrl, 500),
        isApproved: Boolean(b.isApproved),
      })
      .where(eq(testimonials.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update testimonial' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid testimonial ID' });
    await db.delete(testimonials).where(eq(testimonials.id, id));
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete testimonial' });
  }
});

// --- Gallery CMS ---
app.get('/api/admin/gallery', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(gallery).orderBy(gallery.sortOrder);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load gallery' });
  }
});

app.post('/api/admin/gallery', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const title = cleanStr(b.title, 150);
    const category = cleanStr(b.category, 60) || 'Campus';
    const imageUrl = cleanStr(b.imageUrl, 500);
    const caption = cleanStr(b.caption, 400);
    if (!title || !imageUrl) {
      return res.status(400).json({ error: 'Title and image URL are required.' });
    }
    const [created] = await db
      .insert(gallery)
      .values({ title, category, imageUrl, caption, isPublished: true, sortOrder: 10 })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add gallery item' });
  }
});

app.delete('/api/admin/gallery/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid gallery ID' });
    await db.delete(gallery).where(eq(gallery.id, id));
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete gallery item' });
  }
});

// --- Placements & Scholarships CMS ---
app.get('/api/admin/placements', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(placements);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load placements' });
  }
});

app.post('/api/admin/placements', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const b = req.body || {};
    const [created] = await db
      .insert(placements)
      .values({
        title: cleanStr(b.title, 160),
        itemType: cleanStr(b.itemType, 40) || 'activity',
        studentName: cleanStr(b.studentName, 120),
        courseName: cleanStr(b.courseName, 80),
        organisationRef: cleanStr(b.organisationRef, 200),
        summary: cleanStr(b.summary, 1000),
        isVerified: Boolean(b.isVerified),
        isDemoData: Boolean(b.isDemoData),
      })
      .returning();
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create placement record' });
  }
});

app.delete('/api/admin/placements/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    await db.delete(placements).where(eq(placements.id, id));
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete placement record' });
  }
});

app.get('/api/admin/scholarships', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(scholarships).orderBy(scholarships.sortOrder);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load scholarships' });
  }
});

app.put('/api/admin/scholarships/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const [updated] = await db
      .update(scholarships)
      .set({
        title: cleanStr(b.title, 160),
        benefitLabel: cleanStr(b.benefitLabel, 80),
        description: cleanStr(b.description, 800),
        documentsNote: cleanStr(b.documentsNote, 500),
        isActive: Boolean(b.isActive),
      })
      .where(eq(scholarships.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update scholarship' });
  }
});

// --- Contact Messages ---
app.get('/api/admin/messages', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

app.patch('/api/admin/messages/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const status = cleanStr(req.body?.status, 30) || 'Replied';
    const [updated] = await db
      .update(contactMessages)
      .set({ status })
      .where(eq(contactMessages.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update message status' });
  }
});

// --- Website Content Settings & SEO ---
app.get('/api/admin/settings', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const [settingsRows, seoRows] = await Promise.all([
      db.select().from(websiteSettings),
      db.select().from(seoMetadata),
    ]);
    res.json({ settings: settingsRows, seo: seoRows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load CMS settings' });
  }
});

app.put('/api/admin/settings', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const updates = req.body?.settings as Record<string, string> | undefined;
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ error: 'Invalid settings payload' });
    }

    for (const [key, value] of Object.entries(updates)) {
      const cleanKey = cleanStr(key, 80);
      const cleanValue = cleanStr(value, 3000);
      if (!cleanKey) continue;
      await db
        .insert(websiteSettings)
        .values({ key: cleanKey, value: cleanValue, groupName: 'cms', updatedAt: new Date() })
        .onConflictDoUpdate({
          target: websiteSettings.key,
          set: { value: cleanValue, updatedAt: new Date() },
        });
    }

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'UPDATE_CMS_SETTINGS',
      entityType: 'website_settings',
      details: `Updated ${Object.keys(updates).length} content keys`,
    });

    res.json({ saved: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save website content' });
  }
});

app.put('/api/admin/seo/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const [updated] = await db
      .update(seoMetadata)
      .set({
        title: cleanStr(b.title, 160),
        description: cleanStr(b.description, 320),
        keywords: cleanStr(b.keywords, 400),
        ogTitle: cleanStr(b.ogTitle, 160),
        ogDescription: cleanStr(b.ogDescription, 320),
        updatedAt: new Date(),
      })
      .where(eq(seoMetadata.id, id))
      .returning();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update SEO metadata' });
  }
});

// --- Users & Roles ---
app.get('/api/admin/users', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const [allUsers, allRoles] = await Promise.all([
      db.select().from(users).orderBy(desc(users.createdAt)),
      db.select().from(roles),
    ]);
    res.json({ users: allUsers, roles: allRoles });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load users' });
  }
});

app.patch('/api/admin/users/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const roleName = cleanStr(req.body?.roleName, 40);
    const isActive = typeof req.body?.isActive === 'boolean' ? req.body.isActive : undefined;
    const roleRow = roleName
      ? await db.select().from(roles).where(eq(roles.name, roleName)).limit(1)
      : [];

    const [updated] = await db
      .update(users)
      .set({
        ...(roleName ? { roleName, roleId: roleRow[0]?.id ?? null } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      })
      .where(eq(users.id, id))
      .returning();

    await logAuditEvent({
      userId: req.dbUser?.id,
      userEmail: req.dbUser?.email || 'admin',
      action: 'UPDATE_USER_ROLE',
      entityType: 'users',
      entityId: String(id),
      details: `role=${roleName}, active=${isActive}`,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.post('/api/admin/notifications/mark-read', requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    await db.update(notifications).set({ isRead: true });
    res.json({ updated: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark notifications read' });
  }
});

// ============================================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC HOSTING
// ============================================================================
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', (_req, res) => {
        res.type('application/javascript');
        res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CAS Azamgarh server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
