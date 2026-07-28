import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  Printer, 
  Calendar, 
  Filter, 
  Users, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { AppData, Course } from '../types';
import { calculateStudentStats } from '../utils/storage';
import { exportToExcel, exportAttendanceReportPDF } from '../utils/exportUtils';

interface ReportsAndStatsProps {
  appData: AppData;
  selectedCourseId: string;
}

export const ReportsAndStats: React.FC<ReportsAndStatsProps> = ({
  appData,
  selectedCourseId
}) => {
  const currentCourse = appData.courses.find((c) => c.id === selectedCourseId) || appData.courses[0];

  const [selectedSection, setSelectedSection] = useState('الكل');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filter sessions
  const courseSessions = appData.sessions.filter((s) => {
    if (s.courseId !== currentCourse?.id) return false;
    if (selectedSection !== 'الكل' && s.section !== selectedSection) return false;
    if (startDate && s.date < startDate) return false;
    if (endDate && s.date > endDate) return false;
    return true;
  });

  // Calculate overall stats
  let totalPresent = 0;
  let totalAbsent = 0;
  let totalLate = 0;
  let totalExcused = 0;

  courseSessions.forEach((sess) => {
    sess.records.forEach((rec) => {
      if (rec.status === 'present') totalPresent++;
      else if (rec.status === 'absent') totalAbsent++;
      else if (rec.status === 'late') totalLate++;
      else if (rec.status === 'excused') totalExcused++;
    });
  });

  const totalRecords = totalPresent + totalAbsent + totalLate + totalExcused;
  const overallAttendanceRate = totalRecords > 0 ? Math.round(((totalPresent + totalLate) / totalRecords) * 100) : 100;

  // Student stats
  const studentStatsList = appData.students
    .filter((s) => selectedSection === 'الكل' || s.section === selectedSection)
    .map((s) => currentCourse ? calculateStudentStats(s, currentCourse, appData) : null)
    .filter(Boolean);

  const atRiskCount = studentStatsList.filter((st) => st?.warningStatus !== 'normal').length;

  // Recharts: Sessions trend
  const trendData = courseSessions.map((sess, idx) => {
    let p = 0;
    let a = 0;
    sess.records.forEach((r) => {
      if (r.status === 'present' || r.status === 'late') p++;
      else if (r.status === 'absent') a++;
    });
    const total = p + a || 1;
    const rate = Math.round((p / total) * 100);

    return {
      name: `م${idx + 1} (${sess.date.slice(5)})`,
      topic: sess.topic,
      'نسبة الحضور %': rate,
      'عدد الحاضرين': p,
      'عدد الغائبين': a
    };
  });

  // Pie chart data
  const pieData = [
    { name: 'حاضر 🟢', value: totalPresent, color: '#10b981' },
    { name: 'غائب 🔴', value: totalAbsent, color: '#f43f5e' },
    { name: 'متأخر 🟡', value: totalLate, color: '#f59e0b' },
    { name: 'بعذر 🔵', value: totalExcused, color: '#3b82f6' }
  ].filter((item) => item.value > 0);

  // Section comparison data
  const sectionComparison = currentCourse?.sections.map((sec) => {
    const secStudents = appData.students.filter((s) => s.section === sec);
    let secPresent = 0;
    let secAbsent = 0;

    appData.sessions
      .filter((s) => s.courseId === currentCourse.id && (s.section === sec || !s.section))
      .forEach((sess) => {
        sess.records.forEach((r) => {
          if (secStudents.some((st) => st.id === r.studentId)) {
            if (r.status === 'present' || r.status === 'late') secPresent++;
            else if (r.status === 'absent') secAbsent++;
          }
        });
      });

    const secTotal = secPresent + secAbsent || 1;
    const secRate = Math.round((secPresent / secTotal) * 100);

    return {
      section: sec,
      'معدل الحضور %': secRate,
      'عدد الغيابات': secAbsent
    };
  }) || [];

  const handleExportStatsExcel = () => {
    const data = studentStatsList.map((st, i) => ({
      '#': i + 1,
      'اسم الطالب': st?.student.name,
      'الرقم الجامعي': st?.student.academicId,
      'الشعبة': st?.student.section,
      'المحاضرات المنعقدة': st?.totalSessions,
      'حاضر': st?.presentCount,
      'غائب': st?.absentCount,
      'متأخر': st?.lateCount,
      'بعذر': st?.excusedCount,
      'نسبة الغياب': `%${st?.absencePercentage}`,
      'نسبة الحضور': `%${st?.attendancePercentage}`,
      'مستوى الإنذار': st?.warningStatus === 'deprived' ? 'حرمان' : st?.warningStatus === 'warning1' ? 'إنذار أول' : 'منتظم'
    }));

    exportToExcel(`تقرير_حضور_شامل_${currentCourse?.code}`, 'التقرير الإحصائي', data);
  };

  return (
    <div className="space-y-6 dir-rtl">
      {/* Header and Controls */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2 space-x-reverse">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              <span>التقارير والإحصائيات التحليلية: {currentCourse?.name}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              رسم بياني لمعدلات الحضور، تتبع الغياب عبر الزمن، وتصدير التقارير الرسمية.
            </p>
          </div>

          <div className="flex items-center space-x-2 space-x-reverse">
            <button
              onClick={handleExportStatsExcel}
              className="flex items-center space-x-1.5 space-x-reverse bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-xs transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>تصدير تقرير Excel مفصل</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">الشعبة الدراسية</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-lg px-3 py-2 font-medium"
            >
              <option value="الكل">جميع الشعب</option>
              {currentCourse?.sections.map((sec) => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">من تاريخ</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-lg px-3 py-2 font-medium"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">إلى تاريخ</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-lg px-3 py-2 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-slate-500 text-xs font-medium block">نسبة الحضور العامة</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">%{overallAttendanceRate}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">معدل التزام جميع الشعب</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-slate-500 text-xs font-medium block">المحاضرات المسجلة</span>
          <span className="text-2xl font-black text-slate-800 mt-1 block">{courseSessions.length}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">من إجمالي {currentCourse?.totalLectures} متوقعة</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-slate-500 text-xs font-medium block">إجمالي حالات الغياب</span>
          <span className="text-2xl font-black text-rose-600 mt-1 block">{totalAbsent}</span>
          <span className="text-[10px] text-slate-400 mt-1 block">في المحاضرات المحددة</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <span className="text-slate-500 text-xs font-medium block">الطلاب المعرضون للحرمان</span>
          <span className="text-2xl font-black text-amber-600 mt-1 block">{atRiskCount} طالب</span>
          <span className="text-[10px] text-slate-400 mt-1 block">تجاوزوا أو اقتربوا من حد الإنذار</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Rate Trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2 space-x-reverse">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>مسار نسبة الحضور حسب المحاضرات</span>
          </h3>

          {trendData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              لا توجد جلسات محاضرات مسجلة لتوليد الرسم البياني
            </div>
          ) : (
            <div className="h-64 dir-ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', fontSize: '11px', textAlign: 'right' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="نسبة الحضور %"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRate)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Status Breakdown Pie Chart */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-800 text-sm">توزيع حالات الحضور والغياب</h3>

          {pieData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              لا توجد بيانات متاحة
            </div>
          ) : (
            <div className="h-64 dir-ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Section Comparison Chart */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-800 text-sm">مقارنة معدل الحضور بين الشعب الدراسية المختلفة</h3>
        <div className="h-56 dir-ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectionComparison}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="section" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
              <Bar dataKey="معدل الحضور %" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
