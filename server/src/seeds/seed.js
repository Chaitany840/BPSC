import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import PYQ from '../models/PYQ.js';
import MockTest from '../models/MockTest.js';

const seed = async () => {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@bpscprepzone.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@Admin123';
  const studentEmail = process.env.SEED_STUDENT_EMAIL || 'aspirant@bpscprepzone.local';
  const studentPassword = process.env.SEED_STUDENT_PASSWORD || 'ChangeMe@Student123';

  if (process.env.NODE_ENV === 'production') {
    const placeholders = new Set(['ChangeMe@Admin123', 'ChangeMe@Student123']);
    if (
      !process.env.SEED_ADMIN_PASSWORD ||
      !process.env.SEED_STUDENT_PASSWORD ||
      placeholders.has(adminPassword) ||
      placeholders.has(studentPassword) ||
      adminPassword.length < 12 ||
      studentPassword.length < 12
    ) {
      throw new Error(
        'FATAL: Set strong non-default SEED_ADMIN_PASSWORD and SEED_STUDENT_PASSWORD (min 12 chars) in production.'
      );
    }
  }

  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: 'BPSC PrepZone Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: 'admin',
        targetExam: 'BPSC Platform Administration',
      },
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: studentEmail },
    {
      $setOnInsert: {
        name: 'Sample Aspirant',
        email: studentEmail,
        passwordHash: await bcrypt.hash(studentPassword, 12),
        role: 'student',
        targetExam: '71st BPSC CCE Prelims',
      },
    },
    { upsert: true, new: true }
  );

  const papers = [
    {
      paperCode: 'bpsc-71-prelims',
      examName: { en: '71st BPSC Integrated CCE Prelims', hi: '71वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा' },
      year: 2025,
      examDate: '13 September 2025',
      totalQuestionsOfficial: 150,
      effectiveEvaluated: 145,
      durationMinutes: 120,
      negativeMarkingLabel: { en: '-1/3 mark per wrong answer', hi: '-1/3 अंक प्रति गलत उत्तर' },
      negativeMarkValue: 1 / 3,
      notes: { en: 'Official metadata verified; verbatim PDF import pending Admin upload.', hi: 'आधिकारिक मेटाडेटा सत्यापित।' },
    },
    {
      paperCode: 'bpsc-70-prelims',
      examName: { en: '70th BPSC Integrated CCE Prelims', hi: '70वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा' },
      year: 2024,
      examDate: '13 December 2024 (Re-exam: 4 Jan 2025)',
      totalQuestionsOfficial: 150,
      durationMinutes: 120,
      negativeMarkingLabel: { en: '-1/3 mark per wrong answer', hi: '-1/3 अंक प्रति गलत उत्तर' },
      negativeMarkValue: 1 / 3,
      notes: { en: 'Official metadata verified; verbatim PDF import pending Admin upload.', hi: 'आधिकारिक मेटाडेटा सत्यापित।' },
    },
    {
      paperCode: 'bpsc-69-prelims',
      examName: { en: '69th BPSC Integrated CCE Prelims', hi: '69वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा' },
      year: 2023,
      examDate: '30 September 2023',
      totalQuestionsOfficial: 150,
      durationMinutes: 120,
      negativeMarkingLabel: { en: '-1/3 mark per wrong answer', hi: '-1/3 अंक प्रति गलत उत्तर' },
      negativeMarkValue: 1 / 3,
      notes: { en: 'Official metadata verified; verbatim PDF import pending Admin upload.', hi: 'आधिकारिक मेटाडेटा सत्यापित।' },
    },
  ];

  for (const p of papers) {
    await PYQ.findOneAndUpdate({ paperCode: p.paperCode }, { $setOnInsert: p }, { upsert: true });
  }

  await MockTest.findOneAndUpdate(
    { title: '71st BPSC Starter Mini Mock' },
    {
      $setOnInsert: {
        title: '71st BPSC Starter Mini Mock',
        type: 'mini',
        description: 'Seeded quick-start mock template.',
        questionCount: 15,
        durationMinutes: 15,
        marksPerCorrect: 1,
        negativeMark: 1 / 3,
        isPublished: true,
      },
    },
    { upsert: true }
  );

  console.log('Seed completed cleanly.');
  console.log(`Admin account: ${adminEmail}`);
  console.log(`Student account: ${studentEmail}`);
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
