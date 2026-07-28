import React, { useState, useEffect } from 'react';
import { 
  getLocalData, 
  saveLocalData, 
  syncWithServer, 
  fetchServerData 
} from './utils/storage';
import { 
  AppData, 
  Course, 
  Student, 
  AttendanceSession, 
  SyncStatus,
  AuthUser 
} from './types';
import { Navbar } from './components/Navbar';
import { AttendanceRecorder } from './components/AttendanceRecorder';
import { StudentManager } from './components/StudentManager';
import { CourseManager } from './components/CourseManager';
import { ReportsAndStats } from './components/ReportsAndStats';
import { WarningCenter } from './components/WarningCenter';
import { AIAssistantModal } from './components/AIAssistantModal';
import { LoginScreen } from './components/LoginScreen';
import { StudentPortal } from './components/StudentPortal';

export default function App() {
  const [appData, setAppData] = useState<AppData>(getLocalData());
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('attendance');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced');
  const [sessionToEdit, setSessionToEdit] = useState<AttendanceSession | null>(null);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('muwazib_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem('muwazib_user');
    setCurrentUser(null);
  };

  // Initial load and server fetch
  useEffect(() => {
    async function loadData() {
      const res = await fetchServerData();
      setAppData(res.data);
      setSyncStatus(res.status);
      if (res.data.courses.length > 0) {
        setSelectedCourseId(res.data.courses[0].id);
      }
    }
    loadData();
  }, []);

  // Set default selected course if empty
  useEffect(() => {
    if (!selectedCourseId && appData.courses.length > 0) {
      setSelectedCourseId(appData.courses[0].id);
    }
  }, [appData.courses, selectedCourseId]);

  // Sync helper
  const updateAndSyncData = async (newData: AppData) => {
    setAppData(newData);
    saveLocalData(newData);
    setSyncStatus('syncing');

    const result = await syncWithServer(newData);
    setSyncStatus(result.status);
  };

  const handleManualSyncTrigger = async () => {
    setSyncStatus('syncing');
    const result = await syncWithServer(appData);
    setSyncStatus(result.status);
  };

  // Session Handlers
  const handleSaveSession = (session: AttendanceSession) => {
    const existingIdx = appData.sessions.findIndex((s) => s.id === session.id);
    let updatedSessions: AttendanceSession[];

    if (existingIdx >= 0) {
      updatedSessions = [...appData.sessions];
      updatedSessions[existingIdx] = session;
    } else {
      updatedSessions = [session, ...appData.sessions];
    }

    const updatedData: AppData = {
      ...appData,
      sessions: updatedSessions
    };

    updateAndSyncData(updatedData);
    setSessionToEdit(null);
  };

  // Student Handlers
  const handleAddStudent = (student: Student) => {
    const updatedData: AppData = {
      ...appData,
      students: [student, ...appData.students]
    };
    updateAndSyncData(updatedData);
  };

  const handleUpdateStudent = (student: Student) => {
    const updatedData: AppData = {
      ...appData,
      students: appData.students.map((s) => (s.id === student.id ? student : s))
    };
    updateAndSyncData(updatedData);
  };

  const handleDeleteStudent = (studentId: string) => {
    const updatedData: AppData = {
      ...appData,
      students: appData.students.filter((s) => s.id !== studentId)
    };
    updateAndSyncData(updatedData);
  };

  const handleBatchImportStudents = (newStudents: Student[]) => {
    const updatedData: AppData = {
      ...appData,
      students: [...newStudents, ...appData.students]
    };
    updateAndSyncData(updatedData);
  };

  // Course Handlers
  const handleAddCourse = (course: Course) => {
    const updatedData: AppData = {
      ...appData,
      courses: [...appData.courses, course]
    };
    updateAndSyncData(updatedData);
    setSelectedCourseId(course.id);
  };

  const handleUpdateCourse = (course: Course) => {
    const updatedData: AppData = {
      ...appData,
      courses: appData.courses.map((c) => (c.id === course.id ? course : c))
    };
    updateAndSyncData(updatedData);
  };

  const handleDeleteCourse = (courseId: string) => {
    const updatedCourses = appData.courses.filter((c) => c.id !== courseId);
    const updatedData: AppData = {
      ...appData,
      courses: updatedCourses
    };
    updateAndSyncData(updatedData);
    if (selectedCourseId === courseId && updatedCourses.length > 0) {
      setSelectedCourseId(updatedCourses[0].id);
    }
  };

  const handleQuickAddSession = () => {
    setSessionToEdit(null);
    setActiveTab('attendance');
  };

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  if (currentUser.role === 'student') {
    return (
      <StudentPortal
        currentUser={currentUser}
        appData={appData}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans dir-rtl antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        courses={appData.courses}
        selectedCourseId={selectedCourseId}
        setSelectedCourseId={setSelectedCourseId}
        syncStatus={syncStatus}
        onSyncTrigger={handleManualSyncTrigger}
        onQuickAddSession={handleQuickAddSession}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
        {activeTab === 'attendance' && (
          <AttendanceRecorder
            appData={appData}
            selectedCourseId={selectedCourseId}
            onSaveSession={handleSaveSession}
            existingSessionToEdit={sessionToEdit}
          />
        )}

        {activeTab === 'students' && (
          <StudentManager
            appData={appData}
            selectedCourseId={selectedCourseId}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onBatchImportStudents={handleBatchImportStudents}
          />
        )}

        {activeTab === 'courses' && (
          <CourseManager
            appData={appData}
            onAddCourse={handleAddCourse}
            onUpdateCourse={handleUpdateCourse}
            onDeleteCourse={handleDeleteCourse}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsAndStats
            appData={appData}
            selectedCourseId={selectedCourseId}
          />
        )}

        {activeTab === 'warnings' && (
          <WarningCenter
            appData={appData}
            selectedCourseId={selectedCourseId}
          />
        )}

        {activeTab === 'ai' && (
          <AIAssistantModal
            appData={appData}
            selectedCourseId={selectedCourseId}
          />
        )}
      </main>
    </div>
  );
}
