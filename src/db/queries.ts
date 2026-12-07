import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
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
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, name: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({ email, lastLoginAt: new Date() })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const adminRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, 'admin'))
      .limit(1);

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        name: name || 'CAS Administrator',
        roleId: adminRole[0]?.id ?? null,
        roleName: 'admin',
        isActive: true,
        lastLoginAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, lastLoginAt: new Date() },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function getPublicBootstrapData() {
  try {
    const [
      allCategories,
      allCourses,
      allFaculty,
      allQuals,
      allNoticeCats,
      allNotices,
      allTestimonials,
      allGallery,
      allPlacements,
      allScholarships,
      allSettings,
      allSeo,
    ] = await Promise.all([
      db.select().from(courseCategories).orderBy(courseCategories.sortOrder),
      db.select().from(courses).where(eq(courses.isPublished, true)).orderBy(courses.sortOrder),
      db.select().from(faculty).where(eq(faculty.isPublished, true)).orderBy(faculty.sortOrder),
      db.select().from(facultyQualifications).orderBy(facultyQualifications.sortOrder),
      db.select().from(noticeCategories),
      db.select().from(notices).orderBy(desc(notices.publishDate)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isApproved, true))
        .orderBy(testimonials.sortOrder),
      db.select().from(gallery).where(eq(gallery.isPublished, true)).orderBy(gallery.sortOrder),
      db.select().from(placements),
      db.select().from(scholarships).where(eq(scholarships.isActive, true)).orderBy(scholarships.sortOrder),
      db.select().from(websiteSettings),
      db.select().from(seoMetadata),
    ]);

    const todayIso = new Date().toISOString().slice(0, 10);
    const activeNotices = allNotices.filter(
      (n) => n.status === 'published' && n.expiryDate >= todayIso
    );
    const archivedNotices = allNotices.filter(
      (n) => n.status === 'archived' || (n.status === 'published' && n.expiryDate < todayIso)
    );

    const facultyWithQuals = allFaculty.map((f) => ({
      ...f,
      qualifications: allQuals
        .filter((q) => q.facultyId === f.id)
        .map((q) => q.degree),
    }));

    const settingsMap: Record<string, string> = {};
    for (const s of allSettings) {
      settingsMap[s.key] = s.value;
    }

    return {
      categories: allCategories,
      courses: allCourses,
      faculty: facultyWithQuals,
      noticeCategories: allNoticeCats,
      activeNotices,
      archivedNotices,
      testimonials: allTestimonials,
      gallery: allGallery,
      placements: allPlacements,
      scholarships: allScholarships,
      settings: settingsMap,
      seo: allSeo,
    };
  } catch (error) {
    console.error('Database query failed in getPublicBootstrapData:', error);
    throw new Error('Failed to load college portal data.', { cause: error });
  }
}

export async function logAuditEvent(params: {
  userId?: number | null;
  userEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
}) {
  try {
    await db.insert(auditLogs).values({
      userId: params.userId ?? null,
      userEmail: params.userEmail,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? '',
      details: params.details ?? '',
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

export {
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
};
