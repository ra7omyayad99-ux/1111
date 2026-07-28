export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Student {
  id: string;
  academicId: string; // الرقم الجامعي / الأكاديمي
  name: string; // اسم الطالب
  section: string; // الشعبة (e.g. "شعبة أ")
  email?: string;
  phone?: string;
  notes?: string;
}

export interface Course {
  id: string;
  code: string; // رمز المادة (e.g. "CS101")
  name: string; // اسم المادة
  totalLectures: number; // إجمالي المحاضرات المتوقعة
  warningThresholdPercent: number; // نسبة الإنذار (e.g. 15%)
  deprivationThresholdPercent: number; // نسبة الحرمان (e.g. 25%)
  sections: string[]; // الشعب المتاحة (e.g. ["شعبة أ", "شعبة ب"])
}

export interface StudentAttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  note?: string;
}

export interface AttendanceSession {
  id: string;
  courseId: string;
  section: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  topic: string; // عنوان المحاضرة / الموضوع
  records: StudentAttendanceRecord[];
  createdAt: string;
}

export interface FilterOptions {
  courseId: string;
  section: string;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus | 'all';
  searchQuery?: string;
}

export interface StudentAttendanceStats {
  student: Student;
  course: Course;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendancePercentage: number;
  absencePercentage: number;
  warningStatus: 'normal' | 'warning1' | 'warning2' | 'deprived';
}

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

export interface AppData {
  courses: Course[];
  students: Student[];
  sessions: AttendanceSession[];
  lastSyncedAt?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'teacher' | 'student';
  academicTitle: string; // الرتبة للأستاذ أو "طالب" للطالب
  department: string;
  university: string;
  studentAcademicId?: string; // الرقم الجامعي في حال كان الحساب طالب
  avatarUrl?: string;
}
