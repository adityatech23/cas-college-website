import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  admissionApplications,
  admissionEnquiries,
  contactMessages,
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
  websiteSettings,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runSeed().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingCategories = await db.select({ value: count() }).from(courseCategories);
  if (Number(existingCategories[0]?.value ?? 0) > 0) {
    return;
  }

  // 1. Roles
  await db.insert(roles).values([
    {
      name: 'admin',
      description: 'Full institutional administration, CMS, CRM, and user management access.',
      permissions: ['all'],
    },
    {
      name: 'counsellor',
      description: 'Admission enquiry follow-up, status updates, and student counselling.',
      permissions: ['enquiries.read', 'enquiries.write', 'students.read'],
    },
    {
      name: 'editor',
      description: 'Website CMS, notices, gallery, courses, and testimonial publishing.',
      permissions: ['cms.read', 'cms.write', 'notices.write'],
    },
  ]).onConflictDoNothing();

  // 2. Course Categories
  const insertedCats = await db
    .insert(courseCategories)
    .values([
      {
        slug: 'undergraduate',
        name: 'Undergraduate Programmes',
        description: 'Three-year degree programmes across Computer Applications, Business Administration, Arts, and Commerce.',
        sortOrder: 1,
      },
      {
        slug: 'postgraduate',
        name: 'Postgraduate Programmes',
        description: 'Advanced master-level academic and technical programmes in Computing, Management, Arts, and Commerce.',
        sortOrder: 2,
      },
      {
        slug: 'diploma',
        name: 'Diploma Programmes',
        description: 'One-year focused computer application and postgraduate diploma tracks.',
        sortOrder: 3,
      },
      {
        slug: 'certificate',
        name: 'Certificate & Professional Courses',
        description: 'Short-term computer literacy, office automation, and NIELIT-related professional programmes.',
        sortOrder: 4,
      },
    ])
    .returning();

  const catId = (slug: string) => insertedCats.find((c) => c.slug === slug)!.id;

  const verifyEligibility =
    'Contact the Admission Office for updated eligibility criteria and verification.';
  const verifyFee = 'Contact the Admission Office for updated fee structure and applicable scholarships.';
  const stdProcess =
    'Submit the Online Admission Enquiry form or visit the CAS Azamgarh campus Admission Office with academic transcripts and identity documents for counselling and verification.';

  // 3. All 16 Verified CAS Programmes (Section 4.6)
  const insertedCourses = await db
    .insert(courses)
    .values([
      // Undergraduate
      {
        slug: 'bca',
        code: 'BCA',
        name: 'Bachelor of Computer Applications (BCA)',
        categoryId: catId('undergraduate'),
        categorySlug: 'undergraduate',
        duration: '3 Years',
        shortDescription:
          'Undergraduate programme focused on computer applications, programming foundations, and software systems.',
        overview:
          'The Bachelor of Computer Applications (BCA) at College of Advance Studies, Azamgarh supports academic and practical learning in computing, programming, database concepts, and modern IT skills.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Core programming principles and problem solving',
          'Database concepts and practical lab sessions',
          'Web technologies and operating system fundamentals',
          'Project work and seminar presentations (syllabus details to be updated by CAS Administration)',
        ],
        careerOpportunities: [
          'Software support & junior application development',
          'IT operations & computer lab administration',
          'Higher studies such as MCA or M.Sc. (CS)',
        ],
        feeInfo: verifyFee,
        faqs: [
          {
            q: 'What is the duration of the BCA programme?',
            a: '3 Years, as listed on the CAS website (subject to institutional verification).',
          },
          {
            q: 'How do I check eligibility and affiliation details?',
            a: 'Contact the Admission Office for updated details regarding university affiliation and eligibility.',
          },
        ],
        verificationNote: 'Duration listed as 3 Years on existing CAS website; verify current norms before enrolment.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 1,
      },
      {
        slug: 'bba',
        code: 'BBA',
        name: 'Bachelor of Business Administration (BBA)',
        categoryId: catId('undergraduate'),
        categorySlug: 'undergraduate',
        duration: '3 Years',
        shortDescription:
          'Three-year undergraduate management programme introducing business administration, finance, and organisational fundamentals.',
        overview:
          'The Bachelor of Business Administration (BBA) builds foundational knowledge in business operations, accounting, marketing principles, and communication for aspiring managers.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Principles of management and business communication',
          'Financial accounting and business economics',
          'Marketing and human resource concepts',
          'Information to be updated by CAS Administration',
        ],
        careerOpportunities: [
          'Management trainee & business operations roles',
          'Banking, retail & administrative coordination',
          'Higher studies such as MBA or M.Com',
        ],
        feeInfo: verifyFee,
        faqs: [
          {
            q: 'Are scholarships available for BBA students?',
            a: 'CAS provides institutional support scholarships for eligible categories. Contact the Admission Office for required documentation.',
          },
        ],
        verificationNote: 'Duration listed as 3 Years on existing CAS website.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 2,
      },
      {
        slug: 'ba',
        code: 'BA',
        name: 'Bachelor of Arts (BA)',
        categoryId: catId('undergraduate'),
        categorySlug: 'undergraduate',
        duration: '3 Years',
        shortDescription:
          'Three-year undergraduate degree in humanities and social sciences supporting broad academic development.',
        overview:
          'The Bachelor of Arts (BA) programme provides foundational study in humanities and liberal arts disciplines.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Subject combinations and semester structure to be updated by CAS Administration',
        ],
        careerOpportunities: [
          'Civil & public service examination preparation',
          'Education, administration & postgraduate studies (MA)',
        ],
        feeInfo: verifyFee,
        faqs: [
          {
            q: 'Which subject combinations are offered in BA?',
            a: 'Contact the Admission Office for updated details on available subject combinations.',
          },
        ],
        verificationNote: 'Duration listed as 3 Years on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 3,
      },
      {
        slug: 'bcom',
        code: 'B.Com',
        name: 'Bachelor of Commerce (B.Com)',
        categoryId: catId('undergraduate'),
        categorySlug: 'undergraduate',
        duration: '3 Years',
        shortDescription:
          'Three-year undergraduate commerce programme covering accounting, taxation, and commercial studies.',
        overview:
          'The Bachelor of Commerce (B.Com) prepares students in accounting, business law, finance, and commercial operations.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Financial & corporate accounting foundations',
          'Business economics and commercial principles',
          'Detailed syllabus to be updated by CAS Administration',
        ],
        careerOpportunities: [
          'Accounting & finance support',
          'Banking & commerce operations',
          'Postgraduate progression to M.Com or MBA',
        ],
        feeInfo: verifyFee,
        faqs: [
          {
            q: 'What is the fee structure for B.Com?',
            a: 'Contact the Admission Office for updated fee details.',
          },
        ],
        verificationNote: 'Duration listed as 3 Years on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 4,
      },
      // Postgraduate
      {
        slug: 'mca',
        code: 'MCA',
        name: 'Master of Computer Applications (MCA)',
        categoryId: catId('postgraduate'),
        categorySlug: 'postgraduate',
        duration: '3 Years (verify current duration)',
        shortDescription:
          'Postgraduate computer applications programme listed as 3 Years on the existing CAS website (subject to current duration verification).',
        overview:
          'The Master of Computer Applications (MCA) supports advanced postgraduate study in software systems, computing concepts, and practical computer lab applications.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Advanced computer applications & software engineering concepts',
          'Database management & practical laboratory modules',
          'Detailed syllabus to be updated by CAS Administration',
        ],
        careerOpportunities: [
          'Software application development & IT systems roles',
          'Systems administration & academic computing roles',
        ],
        feeInfo: verifyFee,
        faqs: [
          {
            q: 'Why does MCA note duration verification?',
            a: 'MCA is listed as 3 Years on the existing CAS website; prospective students should verify current programme duration with the Admission Office.',
          },
        ],
        verificationNote: 'Listed as 3 Years on existing website; verify current programme duration with CAS Administration.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 5,
      },
      {
        slug: 'mba',
        code: 'MBA',
        name: 'Master of Business Administration (MBA)',
        categoryId: catId('postgraduate'),
        categorySlug: 'postgraduate',
        duration: '2 Years',
        shortDescription:
          'Two-year postgraduate management programme developing leadership, analytical, and organisational skills.',
        overview:
          'The Master of Business Administration (MBA) equips graduates with management theory, operational decision-making, and career-oriented business skills.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Management principles & organisational behaviour',
          'Financial, marketing & operations management concepts',
          'Specialisation details to be updated by CAS Administration',
        ],
        careerOpportunities: [
          'Management & business leadership roles',
          'Banking, financial services & corporate operations',
        ],
        feeInfo: verifyFee,
        faqs: [
          {
            q: 'Does MBA include career guidance support?',
            a: 'Yes, CAS provides career counselling and placement guidance activities through its Career Development team.',
          },
        ],
        verificationNote: 'Duration listed as 2 Years on existing CAS website.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 6,
      },
      {
        slug: 'ma',
        code: 'MA',
        name: 'Master of Arts (MA)',
        categoryId: catId('postgraduate'),
        categorySlug: 'postgraduate',
        duration: '2 Years',
        shortDescription: 'Two-year postgraduate humanities programme for advanced academic study.',
        overview:
          'The Master of Arts (MA) supports postgraduate specialisation in arts and humanities disciplines.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: ['Subject specialisations and syllabus to be updated by CAS Administration'],
        careerOpportunities: ['Academic research, teaching preparation & public administration'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 2 Years on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 7,
      },
      {
        slug: 'mcom',
        code: 'M.Com',
        name: 'Master of Commerce (M.Com)',
        categoryId: catId('postgraduate'),
        categorySlug: 'postgraduate',
        duration: '2 Years',
        shortDescription: 'Two-year postgraduate programme in commerce, accounting, and financial principles.',
        overview:
          'Master of Commerce (M.Com) offers postgraduate study in advanced accounting, commercial law, and financial systems.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: ['Postgraduate commerce curriculum to be updated by CAS Administration'],
        careerOpportunities: ['Finance, accounting, banking & academic careers'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 2 Years on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 8,
      },
      {
        slug: 'msc-cs',
        code: 'M.Sc. (CS)',
        name: 'Master of Science in Computer Science (M.Sc. CS)',
        categoryId: catId('postgraduate'),
        categorySlug: 'postgraduate',
        duration: '2 Years',
        shortDescription:
          'Two-year postgraduate science degree focused on computer science fundamentals and practical computing.',
        overview:
          'M.Sc. (Computer Science) strengthens theoretical and practical competencies in computing, algorithms, and computer laboratory work.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: ['Postgraduate computer science modules to be updated by CAS Administration'],
        careerOpportunities: ['Computing, IT instruction & software development roles'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 2 Years on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 9,
      },
      // Diploma
      {
        slug: 'dca',
        code: 'DCA',
        name: 'Diploma in Computer Applications (DCA)',
        categoryId: catId('diploma'),
        categorySlug: 'diploma',
        duration: '1 Year',
        shortDescription:
          'One-year practical computer applications diploma covering office tools and computing essentials.',
        overview:
          'The Diploma in Computer Applications (DCA) offers structured classroom and computer laboratory instruction in practical IT applications.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Computer fundamentals & operating systems',
          'Office productivity & documentation tools',
          'Practical lab assignments (full syllabus to be updated by CAS Administration)',
        ],
        careerOpportunities: ['Computer operator, office assistant & data entry roles'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 1 Year on existing CAS website.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 10,
      },
      {
        slug: 'pgdca',
        code: 'PGDCA',
        name: 'Post Graduate Diploma in Computer Applications (PGDCA)',
        categoryId: catId('diploma'),
        categorySlug: 'diploma',
        duration: '1 Year',
        shortDescription:
          'One-year postgraduate diploma building practical software and IT application competence.',
        overview:
          'PGDCA is designed for graduates seeking practical computer application training supported by CAS laboratory facilities.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Postgraduate computing foundations & database concepts',
          'Programming & practical lab sessions (full syllabus to be updated by CAS Administration)',
        ],
        careerOpportunities: ['IT support, office systems & junior software operations'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 1 Year on existing CAS website.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 11,
      },
      // Certificate & Professional
      {
        slug: 'ccc',
        code: 'CCC',
        name: 'Course on Computer Concepts (CCC)',
        categoryId: catId('certificate'),
        categorySlug: 'certificate',
        duration: '3 Months',
        shortDescription:
          'Three-month NIELIT-related computer literacy programme covering essential digital skills.',
        overview:
          'CCC equips learners with practical foundational skills in operating systems, office productivity, internet usage, and digital financial tools.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Introduction to computers & operating systems',
          'Word processing, spreadsheets & presentations',
          'Internet, email & digital services',
        ],
        careerOpportunities: ['Digital literacy qualification for administrative & clerical applications'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 3 Months on existing CAS website.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 12,
      },
      {
        slug: 'cca',
        code: 'CCA',
        name: 'Certificate in Computer Applications (CCA)',
        categoryId: catId('certificate'),
        categorySlug: 'certificate',
        duration: '3 Months',
        shortDescription: 'Three-month foundational certificate in practical computer applications.',
        overview:
          'CCA provides hands-on introductory training in computer operations and office applications.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: ['Introductory computer & office lab sessions (details via Admission Office)'],
        careerOpportunities: ['Entry-level computer operation & office support'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 3 Months on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 13,
      },
      {
        slug: 'ecc',
        code: 'ECC',
        name: 'Expert Computer Course (ECC)',
        categoryId: catId('certificate'),
        categorySlug: 'certificate',
        duration: '6 Months',
        shortDescription: 'Six-month structured computer proficiency programme with laboratory practice.',
        overview:
          'ECC delivers extended practical training across computer operations, office automation, and foundational IT skills.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: ['Six-month computer lab modules (details to be updated by CAS Administration)'],
        careerOpportunities: ['Computer office management & technical support'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 6 Months on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 14,
      },
      {
        slug: 'moa',
        code: 'MOA',
        name: 'Modern Office Automation (MOA)',
        categoryId: catId('certificate'),
        categorySlug: 'certificate',
        duration: '6 Months',
        shortDescription: 'Six-month practical course focused on workplace computing and office automation.',
        overview:
          'Modern Office Automation (MOA) prepares students for day-to-day digital office workflows, documentation, and spreadsheets.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: ['Office automation tools & practical lab exercises'],
        careerOpportunities: ['Office assistant, billing & documentation executive'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 6 Months on existing CAS website.',
        isFeatured: false,
        isPublished: true,
        sortOrder: 15,
      },
      {
        slug: 'o-level',
        code: 'O Level',
        name: 'O Level Computer Course',
        categoryId: catId('certificate'),
        categorySlug: 'certificate',
        duration: '1 Year',
        shortDescription:
          'One-year NIELIT-related foundational IT programme covering IT tools, web design, programming, and IoT.',
        overview:
          'The O Level course provides structured one-year instruction with dedicated computer laboratory and instructor support at CAS Azamgarh.',
        eligibility: verifyEligibility,
        admissionProcess: stdProcess,
        curriculum: [
          'Information Technology Tools & Network Basics',
          'Web Designing & Publishing fundamentals',
          'Programming & Problem Solving concepts',
          'Practical project & lab assessments (verify current NIELIT schedule with CAS Office)',
        ],
        careerOpportunities: ['Junior IT assistant, web assistant & public-sector IT eligibility'],
        feeInfo: verifyFee,
        faqs: [],
        verificationNote: 'Duration listed as 1 Year on existing CAS website.',
        isFeatured: true,
        isPublished: true,
        sortOrder: 16,
      },
    ])
    .returning();

  // 4. Faculty (All 9 exact records from Section 4.9)
  const facultySeed = [
    {
      slug: 'chandra-bhushan-gupta',
      name: 'Mr. Chandra Bhushan Gupta',
      designation: 'Centre Head / Coordinator',
      department: 'Administration & IT',
      qualificationSummary: 'MCA, BCA, B.Ed.',
      experienceYears: 16,
      experienceLabel: '16 Years',
      bio: 'Leads academic coordination, student guidance, and institutional operations at College of Advance Studies, Azamgarh.',
      quals: ['MCA', 'BCA', 'B.Ed.'],
    },
    {
      slug: 'krishna-sudama',
      name: 'Mr. Krishna Sudama',
      designation: 'IT Faculty',
      department: 'Information Technology',
      qualificationSummary: 'B.Ed., MCA, BCA',
      experienceYears: 12,
      experienceLabel: '12 Years',
      bio: 'Teaches undergraduate and postgraduate Information Technology courses with focus on conceptual clarity.',
      quals: ['B.Ed.', 'MCA', 'BCA'],
    },
    {
      slug: 'deepak-kumar-rai',
      name: 'Mr. Deepak Kumar Rai',
      designation: 'Computer Lecturer',
      department: 'Computer Science',
      qualificationSummary: 'O Level, MCA',
      experienceYears: 13,
      experienceLabel: '13 Years',
      bio: 'Delivers lectures in computer applications, programming fundamentals, and NIELIT-related tracks.',
      quals: ['O Level', 'MCA'],
    },
    {
      slug: 'alok-pandey',
      name: 'Mr. Alok Pandey',
      designation: 'IT Faculty',
      department: 'Information Technology',
      qualificationSummary: 'MCA, BCA',
      experienceYears: 5,
      experienceLabel: '5 Years',
      bio: 'Guides students in computer applications and practical IT coursework.',
      quals: ['MCA', 'BCA'],
    },
    {
      slug: 'shailendra-kumar',
      name: 'Mr. Shailendra Kumar',
      designation: 'Lab Instructor',
      department: 'Computer Laboratories',
      qualificationSummary: 'O Level, BCA',
      experienceYears: 3,
      experienceLabel: '3 Years',
      bio: 'Supports hands-on computer laboratory practicals and student troubleshooting sessions.',
      quals: ['O Level', 'BCA'],
    },
    {
      slug: 'ashish-kumar-singh',
      name: 'Mr. Ashish Kumar Singh',
      designation: 'Lab Instructor',
      department: 'Computer Laboratories',
      qualificationSummary: 'O Level, B.Ed.',
      experienceYears: 6,
      experienceLabel: '6 Years',
      bio: 'Supervises practical computer laboratory sessions and certificate course exercises.',
      quals: ['O Level', 'B.Ed.'],
    },
    {
      slug: 'govind-kumar',
      name: 'Mr. Govind Kumar',
      designation: 'Office Assistant',
      department: 'Administration',
      qualificationSummary: 'Information to be updated by CAS Administration',
      experienceYears: 16,
      experienceLabel: '16 Years',
      bio: 'Supports student administration, admission office coordination, and campus records.',
      quals: [],
    },
    {
      slug: 'singhasan-yadav',
      name: 'Mr. Singhasan Yadav',
      designation: 'IT Faculty',
      department: 'Information Technology',
      qualificationSummary: 'BCA, MCA, B.Ed.',
      experienceYears: 12,
      experienceLabel: '12 Years',
      bio: 'Instructs computer application and IT degree students across theory and practical modules.',
      quals: ['BCA', 'MCA', 'B.Ed.'],
    },
    {
      slug: 'prateek-rai',
      name: 'Mr. Prateek Rai',
      designation: 'Lab Instructor',
      department: 'Computer Laboratories',
      qualificationSummary: 'O Level, BCA',
      experienceYears: 1,
      experienceLabel: '1 Year',
      bio: 'Assists students during computer lab practical hours and foundational computer courses.',
      quals: ['O Level', 'BCA'],
    },
  ];

  for (let i = 0; i < facultySeed.length; i++) {
    const f = facultySeed[i];
    const [inserted] = await db
      .insert(faculty)
      .values({
        slug: f.slug,
        name: f.name,
        designation: f.designation,
        department: f.department,
        qualificationSummary: f.qualificationSummary,
        experienceYears: f.experienceYears,
        experienceLabel: f.experienceLabel,
        bio: f.bio,
        photoUrl: '',
        isPublished: true,
        sortOrder: i + 1,
      })
      .returning();

    if (f.quals.length > 0) {
      await db.insert(facultyQualifications).values(
        f.quals.map((deg, idx) => ({
          facultyId: inserted.id,
          degree: deg,
          sortOrder: idx + 1,
        }))
      );
    }
  }

  // 5. Notice Categories & Notices (Active + Archived demonstration)
  const insertedNoticeCats = await db
    .insert(noticeCategories)
    .values([
      { slug: 'admission-updates', name: 'Admission Updates' },
      { slug: 'examination-notifications', name: 'Examination Notifications' },
      { slug: 'nielit-updates', name: 'NIELIT Updates' },
      { slug: 'results', name: 'Results' },
      { slug: 'university-notices', name: 'University Notices' },
      { slug: 'events', name: 'Events' },
      { slug: 'important-announcements', name: 'Important Announcements' },
    ])
    .returning();

  const noticeCatId = (name: string) =>
    insertedNoticeCats.find((c) => c.name === name)!.id;

  await db.insert(notices).values([
    {
      title: 'Online Admission Enquiries Open for Academic Session 2027–28 (Demo Notice)',
      categoryId: noticeCatId('Admission Updates'),
      categoryName: 'Admission Updates',
      publishDate: '2026-12-01',
      expiryDate: '2027-09-30',
      description:
        'Prospective students seeking admission to BCA, BBA, MCA, MBA, DCA, PGDCA, CCC, and O Level programmes can submit enquiries online or visit the campus Admission Office. [Demo Data]',
      attachmentUrl: '',
      status: 'published',
      isDemoData: true,
    },
    {
      title: 'NIELIT CCC & O Level Examination Schedule Update Reminder (Demo Notice)',
      categoryId: noticeCatId('NIELIT Updates'),
      categoryName: 'NIELIT Updates',
      publishDate: '2026-11-28',
      expiryDate: '2027-06-30',
      description:
        'Students enrolled in CCC and O Level batches are advised to contact the Coordinator desk for batch practical schedules and admit card instructions. [Demo Data]',
      attachmentUrl: '',
      status: 'published',
      isDemoData: true,
    },
    {
      title: 'Scholarship Documentation Verification Window (Demo Notice)',
      categoryId: noticeCatId('Important Announcements'),
      categoryName: 'Important Announcements',
      publishDate: '2026-11-20',
      expiryDate: '2027-05-31',
      description:
        'Applicants eligible under BPL, Orphan, Single-Parent, Martyr Family, or Disability support provisions should submit supporting verification documents at the Admission Office. [Demo Data]',
      attachmentUrl: '',
      status: 'published',
      isDemoData: true,
    },
    {
      title: 'Previous Session Practical Lab Timetable (Archived Demo Notice)',
      categoryId: noticeCatId('Examination Notifications'),
      categoryName: 'Examination Notifications',
      publishDate: '2025-02-10',
      expiryDate: '2025-04-30',
      description:
        'Expired demonstration notice automatically moved to the Archive tab once past its expiry date. [Demo Data]',
      attachmentUrl: '',
      status: 'published',
      isDemoData: true,
    },
  ]);

  // 6. Testimonials (6 exact students from Section 4.11, no fabricated quotes)
  await db.insert(testimonials).values([
    {
      studentName: 'Miss Khushboo Yadav',
      courseName: 'CCC',
      quote:
        'Verified CAS student feedback record (CCC programme). Full testimonial quote to be updated from official CAS archive by Administration.',
      photoUrl: '',
      isApproved: true,
      isDemoData: false,
      sortOrder: 1,
    },
    {
      studentName: 'Miss Harshita Pandey',
      courseName: 'MBA',
      quote:
        'Verified CAS student feedback record (MBA programme). Full testimonial quote to be updated from official CAS archive by Administration.',
      photoUrl: '',
      isApproved: true,
      isDemoData: false,
      sortOrder: 2,
    },
    {
      studentName: 'Miss Payal Kumari',
      courseName: 'O Level',
      quote:
        'Verified CAS student feedback record (O Level programme). Full testimonial quote to be updated from official CAS archive by Administration.',
      photoUrl: '',
      isApproved: true,
      isDemoData: false,
      sortOrder: 3,
    },
    {
      studentName: 'Mr. Fazalurrahman',
      courseName: 'DCA',
      quote:
        'Verified CAS student feedback record (DCA programme). Full testimonial quote to be updated from official CAS archive by Administration.',
      photoUrl: '',
      isApproved: true,
      isDemoData: false,
      sortOrder: 4,
    },
    {
      studentName: 'Mr. Anubhav Rai',
      courseName: 'MOA',
      quote:
        'Verified CAS student feedback record (MOA programme). Full testimonial quote to be updated from official CAS archive by Administration.',
      photoUrl: '',
      isApproved: true,
      isDemoData: false,
      sortOrder: 5,
    },
    {
      studentName: 'Miss Kashish Pathak',
      courseName: 'BCA',
      quote:
        'Verified CAS student feedback record (BCA programme). Full testimonial quote to be updated from official CAS archive by Administration.',
      photoUrl: '',
      isApproved: true,
      isDemoData: false,
      sortOrder: 6,
    },
  ]);

  // 7. Gallery
  await db.insert(gallery).values([
    {
      title: 'CAS Academic Building & Courtyard',
      category: 'Campus',
      imageUrl: '/src/assets/images/cas_campus_hero_1796632275633.jpg',
      caption: 'College of Advance Studies main academic complex at Basdev Nagar, Nibi (Belaisa), Azamgarh.',
      isPublished: true,
      sortOrder: 1,
    },
    {
      title: 'Computer Science & IT Laboratory',
      category: 'Labs',
      imageUrl: '/src/assets/images/cas_computer_lab_1796632276310.jpg',
      caption: 'Dedicated practical workstations supporting BCA, MCA, PGDCA, O Level, and CCC batches.',
      isPublished: true,
      sortOrder: 2,
    },
    {
      title: 'Central Academic Library',
      category: 'Library',
      imageUrl: '/src/assets/images/cas_library_hall_1796632276603.jpg',
      caption: 'College library housing over 2,000 books across Information Technology, Management, Commerce, and Arts.',
      isPublished: true,
      sortOrder: 3,
    },
    {
      title: 'Interactive Lecture & Seminar Room',
      category: 'Classrooms',
      imageUrl: '/src/assets/images/cas_lecture_seminar_1796632276125.jpg',
      caption: 'Structured classroom sessions for undergraduate and postgraduate programmes.',
      isPublished: true,
      sortOrder: 4,
    },
    {
      title: 'Career Counselling & Placement Seminar',
      category: 'Events',
      imageUrl: '/src/assets/images/cas_career_workshop_1796632278616.jpg',
      caption: 'Guided career counselling, resume workshops, and industry readiness interactions.',
      isPublished: true,
      sortOrder: 5,
    },
    {
      title: 'Campus Sports & Student Activities',
      category: 'Events',
      imageUrl: '/src/assets/images/cas_campus_activities_1796632277366.jpg',
      caption: 'Extracurricular student engagement, technical exhibitions, and campus sports activities.',
      isPublished: true,
      sortOrder: 6,
    },
  ]);

  // 8. Placements (Section 4.10 - accurate, zero fabricated packages)
  await db.insert(placements).values([
    {
      title: 'Career Counselling & Interview Readiness Cell',
      itemType: 'activity',
      studentName: '',
      courseName: 'All Programmes',
      organisationRef: '',
      summary:
        'Dedicated career guidance, soft-skills mentoring, and resume preparation workshops supporting IT and Management students.',
      isVerified: true,
      isDemoData: false,
    },
    {
      title: 'Internship & Industry Interaction Workshops',
      itemType: 'activity',
      studentName: '',
      courseName: 'BCA / MCA / BBA / MBA',
      organisationRef: '',
      summary:
        'Practical project mentoring and local/regional industry interaction seminars designed to prepare students for professional roles.',
      isVerified: true,
      isDemoData: false,
    },
    {
      title: 'Historical Website Organisation Mentions (Pending Verification)',
      itemType: 'partner_note',
      studentName: '',
      courseName: '',
      organisationRef: 'HDFC Bank, IBM, ICICI Bank, TCS, HCL, Wipro',
      summary:
        'The existing CAS website references these organisations. They are shown strictly as unverified historical references pending official confirmation from CAS Management.',
      isVerified: false,
      isDemoData: false,
    },
    {
      title: 'Alumni Career Progression Profile (Demo Placeholder)',
      itemType: 'story',
      studentName: 'Demo Alumni Record',
      courseName: 'BCA / MCA',
      organisationRef: 'Information to be updated by CAS Administration',
      summary:
        'Placeholder slot for verified alumni stories managed through the CAS Admin CMS. [Demo Data]',
      isVerified: false,
      isDemoData: true,
    },
  ]);

  // 9. Scholarships (All 5 exact provisions from Section 4.12)
  await db.insert(scholarships).values([
    {
      title: 'Below Poverty Line (BPL) Support',
      benefitLabel: 'Free Education',
      description:
        'Free education provision for students living below the poverty line, as referenced on the official CAS website.',
      documentsNote: 'Contact the Admission Office to understand eligibility, required documents and applicable scholarship conditions.',
      isActive: true,
      sortOrder: 1,
    },
    {
      title: 'Orphaned Students Support',
      benefitLabel: 'Free Education',
      description:
        'Free education support for orphaned students pursuing eligible programmes at College of Advance Studies.',
      documentsNote: 'Contact the Admission Office to understand eligibility, required documents and applicable scholarship conditions.',
      isActive: true,
      sortOrder: 2,
    },
    {
      title: 'Single-Parent Loss Support',
      benefitLabel: '50% Fee Discount',
      description:
        '50% fee discount for students who have lost one parent, supporting continuity of higher education.',
      documentsNote: 'Contact the Admission Office to understand eligibility, required documents and applicable scholarship conditions.',
      isActive: true,
      sortOrder: 3,
    },
    {
      title: 'Children of Martyrs Support',
      benefitLabel: 'Free Education',
      description:
        'Free education support dedicated to the children of martyrs.',
      documentsNote: 'Contact the Admission Office to understand eligibility, required documents and applicable scholarship conditions.',
      isActive: true,
      sortOrder: 4,
    },
    {
      title: 'Students with Disabilities Support',
      benefitLabel: '50% Fee Discount',
      description:
        '50% fee discount for students with disabilities to ensure accessible IT and Management education.',
      documentsNote: 'Contact the Admission Office to understand eligibility, required documents and applicable scholarship conditions.',
      isActive: true,
      sortOrder: 5,
    },
  ]);

  // 10. Website Settings
  await db.insert(websiteSettings).values([
    { key: 'institution_name', value: 'College of Advance Studies (CAS)', groupName: 'identity' },
    { key: 'institution_subtitle', value: 'An IT & Management College · A Unit of Futuristic Foundation of Advance Studies and Research', groupName: 'identity' },
    { key: 'tagline', value: 'Empowering Students Through Quality Education, Innovation & Career Development.', groupName: 'identity' },
    { key: 'iso_certification', value: 'ISO 9001:2015 Certified · Certificate No. SMS/QMS/D19/1874', groupName: 'identity' },
    { key: 'hero_headline', value: 'Build Your Future With Knowledge, Skills & Opportunities.', groupName: 'homepage' },
    { key: 'hero_subtext', value: 'Explore career-oriented programmes in Information Technology, Management, Commerce, Arts and Computer Education at College of Advance Studies, Azamgarh.', groupName: 'homepage' },
    { key: 'about_intro', value: 'College of Advance Studies (CAS), established under the trust Futuristic Foundation of Advance Studies and Research, is an IT and Management College located in Azamgarh, Uttar Pradesh. The institution aims to provide educational opportunities across Information Technology, Management, Commerce, Arts and professional computer education. CAS offers undergraduate, postgraduate, diploma and certificate programmes designed to support academic development and career-oriented learning.', groupName: 'homepage' },
    { key: 'vision_text', value: 'To nurture skilled, ethical, and career-ready graduates in Azamgarh and eastern Uttar Pradesh through accessible IT, Management, and higher education.', groupName: 'homepage' },
    { key: 'mission_text', value: 'To deliver structured classroom instruction, practical computer laboratory training, academic mentoring, and inclusive scholarship support under the Futuristic Foundation of Advance Studies and Research.', groupName: 'homepage' },
    { key: 'address', value: 'In Front of Krishi Mandi, Basdev Nagar, Nibi (Belaisa), Post-Palhani, District Azamgarh, Uttar Pradesh, India – 276001', groupName: 'contact' },
    { key: 'phone_primary', value: '+91 9918301402', groupName: 'contact' },
    { key: 'phone_secondary', value: '+91 9336859448', groupName: 'contact' },
    { key: 'email', value: 'cas.azm@gmail.com', groupName: 'contact' },
    { key: 'whatsapp_number', value: '919918301402', groupName: 'contact' },
    { key: 'hostel_note', value: 'Hostel facilities are referenced on the institutional website; current seat availability must be verified with the CAS Administration Office.', groupName: 'campus' },
    { key: 'library_note', value: 'Central library stocked with more than 2,000 books across IT, Management, Commerce, and Arts.', groupName: 'campus' },
  ]);

  // 11. SEO Metadata
  await db.insert(seoMetadata).values([
    {
      pageSlug: 'home',
      title: 'College of Advance Studies (CAS), Azamgarh – IT & Management College',
      description: 'Explore BCA, BBA, MCA, MBA, PGDCA, DCA, O Level & CCC programmes at College of Advance Studies, Azamgarh.',
      keywords: 'College in Azamgarh, BCA College in Azamgarh, MCA College in Azamgarh, MBA College in Azamgarh, Computer Courses in Azamgarh',
      ogTitle: 'College of Advance Studies (CAS), Azamgarh',
      ogDescription: 'Empowering Students Through Quality Education, Innovation & Career Development.',
    },
    {
      pageSlug: 'admissions',
      title: 'Online Admission Enquiry 2027–28 | College of Advance Studies, Azamgarh',
      description: 'Apply online for BCA, BBA, MCA, MBA, PGDCA, O Level, and CCC admissions at CAS Azamgarh.',
      keywords: 'CAS Azamgarh Admission, Online Admission Enquiry Azamgarh, BCA Admission Azamgarh',
      ogTitle: 'Admissions 2027–28 – CAS Azamgarh',
      ogDescription: 'Submit your online admission enquiry for Academic Session 2027–28.',
    },
    {
      pageSlug: 'courses',
      title: 'Academic Programmes & Computer Courses | CAS Azamgarh',
      description: 'Browse UG, PG, Diploma, and NIELIT-related Certificate courses at College of Advance Studies, Azamgarh.',
      keywords: 'CCC Course in Azamgarh, O Level Course in Azamgarh, PGDCA Course in Azamgarh',
      ogTitle: 'Academic Programmes – CAS Azamgarh',
      ogDescription: 'Career-oriented IT, Management, Commerce, Arts & Computer Education courses.',
    },
  ]);

  // 12. Demonstration Admission Enquiries (Clearly marked isDemoData: true)
  const findCourseId = (code: string) =>
    insertedCourses.find((c) => c.code === code)?.id ?? null;

  const demoEnquiries = await db
    .insert(admissionEnquiries)
    .values([
      {
        enquiryCode: 'CAS2027-0001',
        fullName: 'Demo Applicant – Aarav Verma',
        fatherName: 'Shri Rajesh Verma',
        motherName: 'Smt. Sunita Verma',
        dob: '2007-05-14',
        gender: 'Male',
        mobile: '9000000101',
        whatsapp: '9000000101',
        email: 'demo.applicant1@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Azamgarh',
        fullAddress: 'Demo Address, Sidhari, Azamgarh',
        highestQualification: '10+2 (Intermediate)',
        institutionName: 'Demo Inter College, Azamgarh',
        boardUniversity: 'UP Board',
        passingYear: '2026',
        percentageCgpa: '78%',
        courseId: findCourseId('BCA'),
        courseName: 'Bachelor of Computer Applications (BCA)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'Phone',
        requestCounsellingCall: true,
        status: 'New',
        assignedCounsellorName: 'Mr. Chandra Bhushan Gupta',
        followUpDate: '2026-12-10',
        internalNotes: 'Demo Data: Interested in BCA morning batch and computer lab facilities.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0002',
        fullName: 'Demo Applicant – Priya Tiwari',
        fatherName: 'Shri Anil Tiwari',
        motherName: 'Smt. Meera Tiwari',
        dob: '2005-08-21',
        gender: 'Female',
        mobile: '9000000102',
        whatsapp: '9000000102',
        email: 'demo.applicant2@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Azamgarh',
        fullAddress: 'Demo Address, Civil Lines, Azamgarh',
        highestQualification: 'Graduation (B.Com)',
        institutionName: 'Demo Degree College',
        boardUniversity: 'VBSPU',
        passingYear: '2026',
        percentageCgpa: '72%',
        courseId: findCourseId('MBA'),
        courseName: 'Master of Business Administration (MBA)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'WhatsApp',
        requestCounsellingCall: true,
        status: 'Contacted',
        assignedCounsellorName: 'Mr. Krishna Sudama',
        followUpDate: '2026-12-12',
        internalNotes: 'Demo Data: Initial call completed; requested fee details.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0003',
        fullName: 'Demo Applicant – Rohit Maurya',
        fatherName: 'Shri Dinesh Maurya',
        motherName: 'Smt. Rekha Maurya',
        dob: '2006-03-11',
        gender: 'Male',
        mobile: '9000000103',
        whatsapp: '9000000103',
        email: 'demo.applicant3@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Mau',
        fullAddress: 'Demo Address, Mau',
        highestQualification: '10+2 (Intermediate)',
        institutionName: 'Demo Public School',
        boardUniversity: 'CBSE',
        passingYear: '2026',
        percentageCgpa: '81%',
        courseId: findCourseId('O Level'),
        courseName: 'O Level Computer Course',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'Phone',
        requestCounsellingCall: true,
        status: 'Interested',
        assignedCounsellorName: 'Mr. Deepak Kumar Rai',
        followUpDate: '2026-12-11',
        internalNotes: 'Demo Data: Planning campus visit next week.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0004',
        fullName: 'Demo Applicant – Neha Yadav',
        fatherName: 'Shri Suresh Yadav',
        motherName: 'Smt. Kamla Yadav',
        dob: '2004-11-02',
        gender: 'Female',
        mobile: '9000000104',
        whatsapp: '9000000104',
        email: 'demo.applicant4@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Azamgarh',
        fullAddress: 'Demo Address, Belaisa, Azamgarh',
        highestQualification: 'Graduation (BCA)',
        institutionName: 'Demo College',
        boardUniversity: 'VBSPU',
        passingYear: '2025',
        percentageCgpa: '76%',
        courseId: findCourseId('MCA'),
        courseName: 'Master of Computer Applications (MCA)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'Email',
        requestCounsellingCall: false,
        status: 'Follow-up Required',
        assignedCounsellorName: 'Mr. Chandra Bhushan Gupta',
        followUpDate: '2026-12-08',
        internalNotes: 'Demo Data: Requested verification of MCA duration.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0005',
        fullName: 'Demo Applicant – Vivek Singh',
        fatherName: 'Shri Manoj Singh',
        motherName: 'Smt. Asha Singh',
        dob: '2007-01-19',
        gender: 'Male',
        mobile: '9000000105',
        whatsapp: '9000000105',
        email: 'demo.applicant5@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Azamgarh',
        fullAddress: 'Demo Address, Nibi, Azamgarh',
        highestQualification: '10+2 (Intermediate)',
        institutionName: 'Demo Inter College',
        boardUniversity: 'UP Board',
        passingYear: '2026',
        percentageCgpa: '74%',
        courseId: findCourseId('BBA'),
        courseName: 'Bachelor of Business Administration (BBA)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'Phone',
        requestCounsellingCall: true,
        status: 'Application Submitted',
        assignedCounsellorName: 'Mr. Alok Pandey',
        followUpDate: '2026-12-14',
        internalNotes: 'Demo Data: Application documents submitted at campus desk.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0006',
        fullName: 'Demo Applicant – Ananya Gupta',
        fatherName: 'Shri Ramesh Gupta',
        motherName: 'Smt. Seema Gupta',
        dob: '2005-07-09',
        gender: 'Female',
        mobile: '9000000106',
        whatsapp: '9000000106',
        email: 'demo.applicant6@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Azamgarh',
        fullAddress: 'Demo Address, Palhani, Azamgarh',
        highestQualification: 'Graduation (B.Sc.)',
        institutionName: 'Demo College',
        boardUniversity: 'VBSPU',
        passingYear: '2026',
        percentageCgpa: '80%',
        courseId: findCourseId('PGDCA'),
        courseName: 'Post Graduate Diploma in Computer Applications (PGDCA)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'WhatsApp',
        requestCounsellingCall: true,
        status: 'Admission Confirmed',
        assignedCounsellorName: 'Mr. Singhasan Yadav',
        followUpDate: '',
        internalNotes: 'Demo Data: Admission confirmed after verification.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0007',
        fullName: 'Demo Applicant – Aditya Chauhan',
        fatherName: 'Shri Prem Chauhan',
        motherName: 'Smt. Geeta Chauhan',
        dob: '2007-09-25',
        gender: 'Male',
        mobile: '9000000107',
        whatsapp: '9000000107',
        email: 'demo.applicant7@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Azamgarh',
        fullAddress: 'Demo Address, Azamgarh',
        highestQualification: '10+2 (Intermediate)',
        institutionName: 'Demo School',
        boardUniversity: 'UP Board',
        passingYear: '2026',
        percentageCgpa: '68%',
        courseId: findCourseId('CCC'),
        courseName: 'Course on Computer Concepts (CCC)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'Phone',
        requestCounsellingCall: false,
        status: 'Admission Confirmed',
        assignedCounsellorName: 'Mr. Deepak Kumar Rai',
        followUpDate: '',
        internalNotes: 'Demo Data: Enrolled in upcoming CCC batch.',
        isDemoData: true,
      },
      {
        enquiryCode: 'CAS2027-0008',
        fullName: 'Demo Applicant – Sakshi Mishra',
        fatherName: 'Shri Vinod Mishra',
        motherName: 'Smt. Pooja Mishra',
        dob: '2006-12-03',
        gender: 'Female',
        mobile: '9000000108',
        whatsapp: '9000000108',
        email: 'demo.applicant8@example.invalid',
        state: 'Uttar Pradesh',
        district: 'Jaunpur',
        fullAddress: 'Demo Address, Jaunpur',
        highestQualification: '10+2 (Intermediate)',
        institutionName: 'Demo Academy',
        boardUniversity: 'CBSE',
        passingYear: '2026',
        percentageCgpa: '70%',
        courseId: findCourseId('BCA'),
        courseName: 'Bachelor of Computer Applications (BCA)',
        academicSession: '2027-28',
        studyMode: 'Regular',
        preferredContactMethod: 'Phone',
        requestCounsellingCall: false,
        status: 'Not Interested',
        assignedCounsellorName: 'Mr. Alok Pandey',
        followUpDate: '',
        internalNotes: 'Demo Data: Chose another city for relocation.',
        isDemoData: true,
      },
    ])
    .returning();

  // Demo follow-up history, students, applications, contact messages, notifications
  await db.insert(followUpRecords).values([
    {
      enquiryId: demoEnquiries[1].id,
      authorName: 'Mr. Krishna Sudama',
      note: 'Demo Data: Spoke with student regarding MBA eligibility and counselling schedule.',
      nextFollowUpDate: '2026-12-12',
      statusAfter: 'Contacted',
    },
    {
      enquiryId: demoEnquiries[5].id,
      authorName: 'Mr. Singhasan Yadav',
      note: 'Demo Data: Verified documents and confirmed admission.',
      nextFollowUpDate: '',
      statusAfter: 'Admission Confirmed',
    },
  ]);

  const demoStudents = await db
    .insert(students)
    .values([
      {
        studentCode: 'CAS-STU-2027-001',
        enquiryId: demoEnquiries[5].id,
        fullName: 'Demo Student – Ananya Gupta',
        email: 'demo.applicant6@example.invalid',
        mobile: '9000000106',
        courseId: findCourseId('PGDCA'),
        courseName: 'Post Graduate Diploma in Computer Applications (PGDCA)',
        academicSession: '2027-28',
        enrollmentStatus: 'Confirmed (Demo Data)',
        isDemoData: true,
      },
      {
        studentCode: 'CAS-STU-2027-002',
        enquiryId: demoEnquiries[6].id,
        fullName: 'Demo Student – Aditya Chauhan',
        email: 'demo.applicant7@example.invalid',
        mobile: '9000000107',
        courseId: findCourseId('CCC'),
        courseName: 'Course on Computer Concepts (CCC)',
        academicSession: '2027-28',
        enrollmentStatus: 'Confirmed (Demo Data)',
        isDemoData: true,
      },
    ])
    .returning();

  await db.insert(admissionApplications).values([
    {
      applicationCode: 'APP-2027-0001',
      enquiryId: demoEnquiries[4].id,
      courseId: findCourseId('BBA'),
      status: 'Submitted',
      notes: 'Demo Data: Application form received.',
      isDemoData: true,
    },
    {
      applicationCode: 'APP-2027-0002',
      enquiryId: demoEnquiries[5].id,
      studentId: demoStudents[0].id,
      courseId: findCourseId('PGDCA'),
      status: 'Approved',
      notes: 'Demo Data: Confirmed student enrollment.',
      isDemoData: true,
    },
  ]);

  await db.insert(contactMessages).values([
    {
      name: 'Demo Visitor – Vivek Kumar',
      email: 'demo.visitor@example.invalid',
      phone: '9000000201',
      subject: 'Hostel Facility Verification',
      message: 'Demo Data: Could you confirm current hostel availability and timings for outstation students?',
      status: 'Unread',
      isDemoData: true,
    },
  ]);

  await db.insert(notifications).values([
    {
      type: 'enquiry',
      title: 'Demo Enquiry CAS2027-0001',
      message: 'Demo Applicant – Aarav Verma submitted an enquiry for BCA (Demo Data).',
      channel: 'in_app',
      isRead: false,
      referenceId: 'CAS2027-0001',
    },
    {
      type: 'follow_up',
      title: 'Follow-up Due: CAS2027-0004',
      message: 'Scheduled follow-up for Demo Applicant – Neha Yadav (MCA) (Demo Data).',
      channel: 'in_app',
      isRead: false,
      referenceId: 'CAS2027-0004',
    },
  ]);
}
