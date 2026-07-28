import { AppData, Course, Student, AttendanceSession } from '../types';

export const initialCourses: Course[] = [
  {
    id: 'course-1',
    code: 'CS101',
    name: 'برمجة الحواسيب المتقدمة',
    totalLectures: 14,
    warningThresholdPercent: 15, // غياب أكثر من 2 محاضرات = إنذار
    deprivationThresholdPercent: 25, // غياب أكثر من 3.5 محاضرة = حرمان
    sections: ['شعبة أ', 'شعبة ب', 'شعبة ج']
  },
  {
    id: 'course-2',
    code: 'CS202',
    name: 'أنظمة قواعد البيانات',
    totalLectures: 12,
    warningThresholdPercent: 15,
    deprivationThresholdPercent: 25,
    sections: ['شعبة أ', 'شعبة ب']
  },
  {
    id: 'course-3',
    code: 'CS305',
    name: 'الذكاء الاصطناعي وتعلم الآلة',
    totalLectures: 16,
    warningThresholdPercent: 15,
    deprivationThresholdPercent: 20,
    sections: ['شعبة أ', 'شعبة ج']
  }
];

export const initialStudents: Student[] = [
  {
    id: 'std-101',
    academicId: '44101982',
    name: 'أحمد محمد العتيبي',
    section: 'شعبة أ',
    email: 'ahmed.otaibi@univ.edu.sa',
    phone: '0501234567'
  },
  {
    id: 'std-102',
    academicId: '44102341',
    name: 'عبدالرحمن خالد الغامدي',
    section: 'شعبة أ',
    email: 'abdulrahman.g@univ.edu.sa',
    phone: '0502345678'
  },
  {
    id: 'std-103',
    academicId: '44103112',
    name: 'سارة عبدالله الشمري',
    section: 'شعبة أ',
    email: 'sara.shammari@univ.edu.sa',
    phone: '0503456789'
  },
  {
    id: 'std-104',
    academicId: '44104255',
    name: 'عمر يوسف الزهراني',
    section: 'شعبة أ',
    email: 'omar.zahrani@univ.edu.sa',
    phone: '0504567890'
  },
  {
    id: 'std-105',
    academicId: '44105670',
    name: 'فاطمة حسن الحارثي',
    section: 'شعبة أ',
    email: 'fatimah.harthi@univ.edu.sa',
    phone: '0505678901'
  },
  {
    id: 'std-106',
    academicId: '44106891',
    name: 'خالد إبراهيم القحطاني',
    section: 'شعبة ب',
    email: 'khaled.qahtani@univ.edu.sa',
    phone: '0506789012'
  },
  {
    id: 'std-107',
    academicId: '44107123',
    name: 'نورة سليمان الدوسري',
    section: 'شعبة ب',
    email: 'noura.dosari@univ.edu.sa',
    phone: '0507890123'
  },
  {
    id: 'std-108',
    academicId: '44108445',
    name: 'بدر فيصل المطيري',
    section: 'شعبة ب',
    email: 'bader.mutairi@univ.edu.sa',
    phone: '0508901234'
  },
  {
    id: 'std-109',
    academicId: '44109911',
    name: 'منى عبدالعزيز المالكي',
    section: 'شعبة ب',
    email: 'mona.malki@univ.edu.sa',
    phone: '0509012345'
  },
  {
    id: 'std-110',
    academicId: '44110332',
    name: 'ياسر طارق الشهري',
    section: 'شعبة ج',
    email: 'yasser.shehri@univ.edu.sa',
    phone: '0501122334'
  },
  {
    id: 'std-111',
    academicId: '44111789',
    name: 'ريم منصور الحربي',
    section: 'شعبة ج',
    email: 'reem.harbi@univ.edu.sa',
    phone: '0502233445'
  },
  {
    id: 'std-112',
    academicId: '44112654',
    name: 'سعود فهد السبيعي',
    section: 'شعبة ج',
    email: 'saud.subaie@univ.edu.sa',
    phone: '0503344556'
  }
];

export const initialSessions: AttendanceSession[] = [
  {
    id: 'sess-1',
    courseId: 'course-1',
    section: 'شعبة أ',
    date: '2026-07-01',
    time: '09:00',
    topic: 'المقدمة في البرمجة وتجهيز البيئة',
    createdAt: '2026-07-01T09:00:00Z',
    records: [
      { studentId: 'std-101', status: 'present' },
      { studentId: 'std-102', status: 'present' },
      { studentId: 'std-103', status: 'present' },
      { studentId: 'std-104', status: 'absent', note: 'لم يحضر بدون عذر' },
      { studentId: 'std-105', status: 'present' }
    ]
  },
  {
    id: 'sess-2',
    courseId: 'course-1',
    section: 'شعبة أ',
    date: '2026-07-08',
    time: '09:00',
    topic: 'المتغيرات وأنواع البيانات المتقدمة',
    createdAt: '2026-07-08T09:00:00Z',
    records: [
      { studentId: 'std-101', status: 'present' },
      { studentId: 'std-102', status: 'absent' },
      { studentId: 'std-103', status: 'present' },
      { studentId: 'std-104', status: 'absent' },
      { studentId: 'std-105', status: 'late', note: 'تأخر 15 دقيقة' }
    ]
  },
  {
    id: 'sess-3',
    courseId: 'course-1',
    section: 'شعبة أ',
    date: '2026-07-15',
    time: '09:00',
    topic: 'الجمل الشرطية والدوال التكرارية',
    createdAt: '2026-07-15T09:00:00Z',
    records: [
      { studentId: 'std-101', status: 'present' },
      { studentId: 'std-102', status: 'present' },
      { studentId: 'std-103', status: 'present' },
      { studentId: 'std-104', status: 'absent', note: 'الغياب الثالث - يتطلب إنذار' },
      { studentId: 'std-105', status: 'excused', note: 'عذر طبي معتمد' }
    ]
  },
  {
    id: 'sess-4',
    courseId: 'course-1',
    section: 'شعبة أ',
    date: '2026-07-22',
    time: '09:00',
    topic: 'البرمجة كائنية التوجه (OOP)',
    createdAt: '2026-07-22T09:00:00Z',
    records: [
      { studentId: 'std-101', status: 'present' },
      { studentId: 'std-102', status: 'absent', note: 'الغياب الثاني' },
      { studentId: 'std-103', status: 'present' },
      { studentId: 'std-104', status: 'absent', note: 'تجاوز حد الغياب - حرمان' },
      { studentId: 'std-105', status: 'present' }
    ]
  },
  {
    id: 'sess-5',
    courseId: 'course-2',
    section: 'شعبة ب',
    date: '2026-07-05',
    time: '11:00',
    topic: 'مفاهيم العلاقات وتصميم المخططات ERD',
    createdAt: '2026-07-05T11:00:00Z',
    records: [
      { studentId: 'std-106', status: 'present' },
      { studentId: 'std-107', status: 'present' },
      { studentId: 'std-108', status: 'present' },
      { studentId: 'std-109', status: 'late' }
    ]
  },
  {
    id: 'sess-6',
    courseId: 'course-2',
    section: 'شعبة ب',
    date: '2026-07-12',
    time: '11:00',
    topic: 'لغة SQL والاستعلامات الأساسية',
    createdAt: '2026-07-12T11:00:00Z',
    records: [
      { studentId: 'std-106', status: 'present' },
      { studentId: 'std-107', status: 'absent' },
      { studentId: 'std-108', status: 'present' },
      { studentId: 'std-109', status: 'present' }
    ]
  }
];

export const initialAppData: AppData = {
  courses: initialCourses,
  students: initialStudents,
  sessions: initialSessions,
  lastSyncedAt: new Date().toISOString()
};
