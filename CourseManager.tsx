import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Search, 
  UserCheck, 
  UserX, 
  Save, 
  Calendar, 
  BookOpen, 
  Check,
  AlertTriangle,
  MessageSquare,
  Sparkles,
  Users
} from 'lucide-react';
import { 
  Course, 
  Student, 
  AttendanceSession, 
  AttendanceStatus, 
  StudentAttendanceRecord, 
  AppData 
} from '../types';
import { calculateStudentStats } from '../utils/storage';

interface AttendanceRecorderProps {
  appData: AppData;
  selectedCourseId: string;
  onSaveSession: (session: AttendanceSession) => void;
  existingSessionToEdit?: AttendanceSession | null;
}

export const AttendanceRecorder: React.FC<AttendanceRecorderProps> = ({
  appData,
  selectedCourseId,
  onSaveSession,
  existingSessionToEdit
}) => {
  const currentCourse = appData.courses.find((c) => c.id === selectedCourseId) || appData.courses[0];

  const [selectedSection, setSelectedSection] = useState<string>('الكل');
  const [sessionDate, setSessionDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [sessionTime, setSessionTime] = useState<string>(
    new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
  );
  const [sessionTopic, setSessionTopic] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Map studentId -> AttendanceStatus
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, { status: AttendanceStatus; note?: string }>>({});
  const [activeNoteStudentId, setActiveNoteStudentId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState<string>('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Filter students based on current course and selected section
  const availableStudents = appData.students.filter((student) => {
    if (selectedSection !== 'الكل' && student.section !== selectedSection) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        student.name.toLowerCase().includes(q) ||
        student.academicId.includes(q)
      );
    }
    return true;
  });

  // Initialize or populate editing session
  useEffect(() => {
    if (existingSessionToEdit) {
      setSessionDate(existingSessionToEdit.date);
      setSessionTime(existingSessionToEdit.time);
      setSessionTopic(existingSessionToEdit.topic || '');
      setSelectedSection(existingSessionToEdit.section || 'الكل');

      const initialMap: Record<string, { status: AttendanceStatus; note?: string }> = {};
      existingSessionToEdit.records.forEach((r) => {
        initialMap[r.studentId] = { status: r.status, note: r.note };
      });
      setAttendanceRecords(initialMap);
    } else {
      // Default all filtered students to present
      const initialMap: Record<string, { status: AttendanceStatus; note?: string }> = {};
      appData.students.forEach((std) => {
        initialMap[std.id] = { status: 'present' };
      });
      setAttendanceRecords(initialMap);
    }
  }, [existingSessionToEdit, selectedCourseId, appData.students]);

  // Bulk status updates
  const handleMarkAll = (status: AttendanceStatus) => {
    const updated = { ...attendanceRecords };
    availableStudents.forEach((std) => {
      updated[std.id] = { status, note: updated[std.id]?.note };
    });
    setAttendanceRecords(updated);
  };

  const handleSingleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status }
    }));
  };

  const handleSaveNote = (studentId: string) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], note: tempNoteText }
    }));
    setActiveNoteStudentId(null);
    setTempNoteText('');
  };

  // Compute live counter stats
  let presentCount = 0;
  let absentCount = 0;

  availableStudents.forEach((std) => {
    const st = attendanceRecords[std.id]?.status || 'present';
    if (st === 'present') presentCount++;
    else if (st === 'absent') absentCount++;
  });

  const totalFiltered = availableStudents.length;
  const attendancePercentage = totalFiltered > 0 ? Math.round((presentCount / totalFiltered) * 100) : 0;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCourse) return;

    const recordsArray: StudentAttendanceRecord[] = availableStudents.map((std) => ({
      studentId: std.id,
      status: attendanceRecords[std.id]?.status || 'present',
      note: attendanceRecords[std.id]?.note
    }));

    const sessionObj: AttendanceSession = {
      id: existingSessionToEdit ? existingSessionToEdit.id : `session-${Date.now()}`,
      courseId: currentCourse.id,
      section: selectedSection,
      date: sessionDate,
      time: sessionTime,
      topic: sessionTopic || 'محاضرة دورية',
      records: recordsArray,
      createdAt: new Date().toISOString()
    };

    onSaveSession(sessionObj);
    setSaveSuccessMessage('تم حفظ سجل الحضور والغياب بنجاح وتحديث التقارير السحابية!');
    setTimeout(() => setSaveSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6 dir-rtl">
      {/* Top Banner & Lecture Meta Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-md">
                {currentCourse?.code}
              </span>
              <h2 className="text-xl font-bold text-slate-800">
                تسجيل كشف الحضور: {currentCourse?.name}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              حدد الشعبة والتاريخ، ثم اضغط على زر الحالة للتحضير السريع.
            </p>
          </div>

          {/* Controls: Date, Time, Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                الشعبة
              </label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-700 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 font-medium"
              >
                <option value="الكل">كل الشعب</option>
                {currentCourse?.sections.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                تاريخ المحاضرة
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 text-slate-700 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                الوقت
              </label>
              <input
                type="time"
                value={sessionTime}
                onChange={(e) => setSessionTime(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-700 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 font-medium"
              />
            </div>
          </div>
        </div>

        {/* Topic Input & Quick Search */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              موضوع / عنوان المحاضرة (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: المحاضرة الثالثة - العمليات على المصفوفات..."
              value={sessionTopic}
              onChange={(e) => setSessionTopic(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              تصفية وبحث في قائمة الطلاب
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="ابحث باسم الطالب أو الرقم الجامعي..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-xs rounded-lg pr-9 pl-3 py-2 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Counter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3 text-center shadow-xs">
          <span className="text-slate-400 text-[11px] font-medium block">إجمالي الطلاب</span>
          <span className="text-xl font-black text-slate-800">{totalFiltered}</span>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center shadow-xs">
          <span className="text-emerald-700 text-[11px] font-semibold block">حاضر 🟢</span>
          <span className="text-xl font-black text-emerald-800">{presentCount}</span>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-center shadow-xs">
          <span className="text-rose-700 text-[11px] font-semibold block">غائب 🔴</span>
          <span className="text-xl font-black text-rose-800">{absentCount}</span>
        </div>

        <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-3 text-center shadow-xs flex flex-col justify-center">
          <span className="text-slate-400 text-[10px] font-medium block">نسبة الحضور</span>
          <span className="text-xl font-black text-emerald-400">%{attendancePercentage}</span>
        </div>
      </div>

      {/* Bulk Action Buttons & Notification Message */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
        <div className="flex items-center space-x-2 space-x-reverse flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll('present')}
            className="flex items-center space-x-1 space-x-reverse bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-xs transition-colors active:scale-95"
          >
            <UserCheck className="w-4 h-4" />
            <span>تحضير الجميع (حاضر)</span>
          </button>

          <button
            type="button"
            onClick={() => handleMarkAll('absent')}
            className="flex items-center space-x-1 space-x-reverse bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-xs transition-colors active:scale-95"
          >
            <UserX className="w-4 h-4" />
            <span>جعل الجميع (غائبين)</span>
          </button>
        </div>

        {saveSuccessMessage && (
          <div className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center space-x-2 space-x-reverse shadow-xs">
            <Check className="w-4 h-4" />
            <span>{saveSuccessMessage}</span>
          </div>
        )}
      </div>

      {/* Student Attendance List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {availableStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Users className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">لا يوجد طلاب مطبقون لشروط البحث أو الشعبة المحددة</p>
            <p className="text-xs text-slate-400 mt-1">تأكد من اختيار الشعبة الصحيحة أو قم بإضافة طلاب جدد للمادة.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {availableStudents.map((student, idx) => {
              const currentRec = attendanceRecords[student.id] || { status: 'present' };
              const currentStatus = currentRec.status;
              const hasNote = Boolean(currentRec.note);

              // Calculate student historical stats to show warning alerts
              const stats = calculateStudentStats(student, currentCourse, appData);

              return (
                <div
                  key={student.id}
                  className={`p-4 transition-colors hover:bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    currentStatus === 'absent'
                      ? 'bg-rose-50/30'
                      : ''
                  }`}
                >
                  {/* Student Info */}
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <div className="w-8 h-8 rounded-full bg-slate-200 font-black text-slate-600 flex items-center justify-center text-xs shrink-0">
                      {idx + 1}
                    </div>

                    <div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <h4 className="font-bold text-slate-800 text-sm">{student.name}</h4>
                        <span className="text-[10px] bg-slate-100 text-slate-600 font-mono font-semibold px-2 py-0.5 rounded border border-slate-200">
                          {student.academicId}
                        </span>
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">
                          {student.section}
                        </span>

                        {/* Warning Alerts */}
                        {stats.warningStatus === 'deprived' && (
                          <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 space-x-reverse shadow-xs">
                            <AlertTriangle className="w-3 h-3" />
                            <span>🛑 تجاوز حد الحرمان</span>
                          </span>
                        )}

                        {stats.warningStatus === 'warning1' && (
                          <span className="text-[10px] bg-amber-500 text-white font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 space-x-reverse shadow-xs">
                            <AlertTriangle className="w-3 h-3" />
                            <span>⚠️ إنذار غياب قريب</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-3 space-x-reverse text-xs text-slate-400 mt-0.5">
                        <span>الغيابات السابقة: <strong className="text-slate-700">{stats.absentCount}</strong></span>
                        <span>•</span>
                        <span>نسبة الحضور: <strong className="text-slate-700">%{stats.attendancePercentage}</strong></span>
                        {hasNote && (
                          <>
                            <span>•</span>
                            <span className="text-amber-700 font-medium bg-amber-100/70 px-2 py-0.5 rounded text-[11px] flex items-center space-x-1 space-x-reverse">
                              <MessageSquare className="w-3 h-3" />
                              <span>ملاحظة: {currentRec.note}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status Toggle Buttons & Note Action */}
                  <div className="flex items-center space-x-1.5 space-x-reverse flex-wrap gap-1">
                    {/* Present Button */}
                    <button
                      type="button"
                      onClick={() => handleSingleStatusChange(student.id, 'present')}
                      className={`flex items-center space-x-1 space-x-reverse px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        currentStatus === 'present'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>حاضر</span>
                    </button>

                    {/* Absent Button */}
                    <button
                      type="button"
                      onClick={() => handleSingleStatusChange(student.id, 'absent')}
                      className={`flex items-center space-x-1 space-x-reverse px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        currentStatus === 'absent'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>غائب</span>
                    </button>

                    {/* Note Popover Toggle */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNoteStudentId(student.id);
                        setTempNoteText(currentRec.note || '');
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-all border border-slate-200"
                      title="إضافة ملاحظة للطالب"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Note Editing Modal */}
      {activeNoteStudentId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dir-rtl">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-800 text-lg flex items-center space-x-2 space-x-reverse">
              <MessageSquare className="w-5 h-5 text-emerald-600" />
              <span>إضافة ملاحظة للطالب</span>
            </h3>

            <textarea
              rows={3}
              placeholder="اكتب أي ملاحظات كـ (تأخر 10 دقائق، قدم عذر طبي، استئذان مبكر)..."
              value={tempNoteText}
              onChange={(e) => setTempNoteText(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-emerald-500"
            />

            <div className="flex items-center justify-end space-x-2 space-x-reverse">
              <button
                type="button"
                onClick={() => setActiveNoteStudentId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => handleSaveNote(activeNoteStudentId)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
              >
                حفظ الملاحظة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Primary Save Floating Footer */}
      <div className="sticky bottom-4 z-30 bg-slate-900 text-white rounded-2xl p-4 shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-white">جاهز لإنهاء حفظ كشف الحضور؟</h4>
          <p className="text-xs text-slate-400">
            سيتم تحديث نسبة حضور الطلاب وتوليد التنبيهات والأرشيف السحابي فور الحفظ.
          </p>
        </div>

        <button
          onClick={handleFormSubmit}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md flex items-center justify-center space-x-2 space-x-reverse active:scale-95 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>حفظ كشف المحاضرة السحابي</span>
        </button>
      </div>
    </div>
  );
};
