import { AppData, StudentAttendanceStats, SyncStatus, Student, Course } from '../types';
import { initialAppData } from '../data/initialData';

const LOCAL_STORAGE_KEY = 'mowatib_attendance_app_data_v1';

export function getLocalData(): AppData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialAppData));
      return initialAppData;
    }
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (error) {
    console.error('Error reading local storage:', error);
    return initialAppData;
  }
}

export function saveLocalData(data: AppData): AppData {
  const updated = {
    ...data,
    lastSyncedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving to local storage:', error);
  }
  return updated;
}

export async function syncWithServer(data: AppData): Promise<{ success: boolean; data: AppData; status: SyncStatus }> {
  try {
    const response = await fetch('/api/data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      const result = await response.json();
      saveLocalData(result.data || data);
      return { success: true, data: result.data || data, status: 'synced' };
    } else {
      return { success: false, data, status: 'offline' };
    }
  } catch {
    return { success: false, data, status: 'offline' };
  }
}

export async function fetchServerData(): Promise<{ data: AppData; status: SyncStatus }> {
  try {
    const response = await fetch('/api/data');
    if (response.ok) {
      const result = await response.json();
      if (result.data) {
        saveLocalData(result.data);
        return { data: result.data, status: 'synced' };
      }
    }
  } catch {
    // Fail silently, fallback to local
  }
  return { data: getLocalData(), status: 'offline' };
}

/**
 * Calculates student attendance statistics for a specific course
 */
export function calculateStudentStats(
  student: Student,
  course: Course,
  appData: AppData
): StudentAttendanceStats {
  const courseSessions = appData.sessions.filter(
    (s) => s.courseId === course.id && (s.section === student.section || !s.section)
  );

  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;

  courseSessions.forEach((session) => {
    const rec = session.records.find((r) => r.studentId === student.id);
    if (rec) {
      if (rec.status === 'present') presentCount++;
      else if (rec.status === 'absent') absentCount++;
      else if (rec.status === 'late') lateCount++;
      else if (rec.status === 'excused') excusedCount++;
    }
  });

  const totalSessions = courseSessions.length;
  
  // Calculate percentages based on expected total lectures or actual sessions held
  const totalLecturesCount = course.totalLectures || Math.max(totalSessions, 1);
  const absencePercentage = Math.round((absentCount / totalLecturesCount) * 100);
  const attendancePercentage = totalSessions > 0 ? Math.round((presentCount / totalSessions) * 100) : 100;

  let warningStatus: 'normal' | 'warning1' | 'warning2' | 'deprived' = 'normal';

  if (absencePercentage >= course.deprivationThresholdPercent) {
    warningStatus = 'deprived';
  } else if (absencePercentage >= course.warningThresholdPercent) {
    warningStatus = 'warning1';
  } else if (absencePercentage >= Math.max(course.warningThresholdPercent - 5, 10)) {
    warningStatus = 'warning2';
  }

  return {
    student,
    course,
    totalSessions,
    presentCount,
    absentCount,
    lateCount,
    excusedCount,
    attendancePercentage,
    absencePercentage,
    warningStatus
  };
}
