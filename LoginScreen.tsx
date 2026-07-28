import React, { useState } from 'react';
import { 
  AlertTriangle, 
  FileText, 
  Printer, 
  Download, 
  Send, 
  X, 
  Users, 
  Sparkles, 
  CheckCircle2 
} from 'lucide-react';
import { AppData, StudentAttendanceStats, Course } from '../types';
import { calculateStudentStats } from '../utils/storage';
import { generateStudentWarningPDF, exportToExcel } from '../utils/exportUtils';

interface WarningCenterProps {
  appData: AppData;
  selectedCourseId: string;
}

export const WarningCenter: React.FC<WarningCenterProps> = ({
  appData,
  selectedCourseId
}) => {
  const currentCourse = appData.courses.find((c) => c.id === selectedCourseId) || appData.courses[0];

  const [activeFilter, setActiveFilter] = useState<'all' | 'warning' | 'deprived'>('all');
  const [selectedStats, setSelectedStats] = useState<StudentAttendanceStats | null>(null);
  const [customNoticeText, setCustomNoticeText] = useState('');
  const [isDraftingAI, setIsDraftingAI] = useState(false);

  // Compute all student stats for this course
  const allStats: StudentAttendanceStats[] = appData.students
    .map((s) => currentCourse ? calculateStudentStats(s, currentCourse, appData) : null)
    .filter(Boolean) as StudentAttendanceStats[];

  const filteredStats = allStats.filter((st) => {
    if (activeFilter === 'warning') return st.warningStatus === 'warning1' || st.warningStatus === 'warning2';
    if (activeFilter === 'deprived') return st.warningStatus === 'deprived';
    return st.warningStatus !== 'normal'; // default show all with warnings
  });

  const deprivedCount = allStats.filter((st) => st.warningStatus === 'deprived').length;
  const warningCount = allStats.filter((st) => st.warningStatus === 'warning1' || st.warningStatus === 'warning2').length;

  const handleOpenNoticeModal = (stats: StudentAttendanceStats) => {
    setSelectedStats(stats);
    setCustomNoticeText(
      `نفيدكم بأنه نظراً لتجاوزكم نسبة الغياب المسموح بها في مقرر (${stats.course.name})، حيث بلغت غياباتكم (${stats.absentCount}) محاضرة بنسبة غياب (%${stats.absencePercentage})، فقد تقرر إصدار هذا الإشعار الأكاديمي. يرجى المراجعة الفورية لتفادي الحرمان النهائي من خوض الاختبارات.`
    );
  };

  const handleAIDraftRequest = async () => {
    if (!selectedStats) return;
    setIsDraftingAI(true);
    try {
      const response = await fetch('/api/ai/draft-warning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: selectedStats.student.name,
          academicId: selectedStats.student.academicId,
          courseName: selectedStats.course.name,
          absenceCount: selectedStats.absentCount,
          warningLevel: selectedStats.warningStatus === 'deprived' ? 'إشعار حرمان نهائي' : 'إنذار غياب أكاديمي',
          tone: 'رسمية وأكاديمية ومحفزة'
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.letterText) {
          setCustomNoticeText(data.letterText);
        }
      }
    } catch {
      // Fallback
    } finally {
      setIsDraftingAI(false);
    }
  };

  const handleExportWarningsExcel = () => {
    const data = filteredStats.map((st, i) => ({
      '#': i + 1,
      'اسم الطالب': st.student.name,
      'الرقم الجامعي': st.student.academicId,
      'الشعبة': st.student.section,
      'المادة': st.course.name,
      'عدد الغيابات': st.absentCount,
      'نسبة الغياب': `%${st.absencePercentage}`,
      'حالة التنبيه': st.warningStatus === 'deprived' ? '🛑 حرمان من الاختبار' : '⚠️ إنذار غياب'
    }));

    exportToExcel(`قائمة_إنذارات_الحرمان_${currentCourse?.code}`, 'الإنذارات', data);
  };

  return (
    <div className="space-y-6 dir-rtl">
      {/* Banner */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2 space-x-reverse">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            <span>مركز تنبيهات غياب الحرمان الأكاديمي</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            نظام التنبيهات الآلي لحساب الحرمان وإصدار الإشعارات والخطابات الرسمية للطلاب.
          </p>
        </div>

        <button
          onClick={handleExportWarningsExcel}
          className="flex items-center space-x-1.5 space-x-reverse bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-200 transition-colors"
        >
          <Download className="w-4 h-4 text-slate-500" />
          <span>تصدير قائمة الإنذارات Excel</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 shadow-xs">
          <span className="text-rose-800 text-xs font-bold block">🛑 الطلاب المحرومون من الاختبار</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{deprivedCount} طالب</span>
          <span className="text-[10px] text-rose-600 mt-1 block">تجاوزوا حد الحرمان (%{currentCourse?.deprivationThresholdPercent})</span>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-xs">
          <span className="text-amber-800 text-xs font-bold block">⚠️ الطلاب الخاضعون للإنذار الأول</span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{warningCount} طالب</span>
          <span className="text-[10px] text-amber-600 mt-1 block">تجاوزوا حد الإنذار (%{currentCourse?.warningThresholdPercent})</span>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs">
          <span className="text-emerald-800 text-xs font-bold block">حدود المادة الحالية</span>
          <span className="text-xs font-bold text-emerald-900 mt-2 block">
            الإنذار: %{currentCourse?.warningThresholdPercent} | الحرمان: %{currentCourse?.deprivationThresholdPercent}
          </span>
          <span className="text-[10px] text-emerald-600 mt-1 block">إجمالي المحاضرات: {currentCourse?.totalLectures}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 space-x-reverse bg-slate-100 p-1.5 rounded-xl w-fit border border-slate-200">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeFilter === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          الجميع ({deprivedCount + warningCount})
        </button>
        <button
          onClick={() => setActiveFilter('deprived')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeFilter === 'deprived' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          المحرومون (🛑 {deprivedCount})
        </button>
        <button
          onClick={() => setActiveFilter('warning')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeFilter === 'warning' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          إنذار أول/ثانٍ (⚠️ {warningCount})
        </button>
      </div>

      {/* Warning Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredStats.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-2" />
            <p className="font-bold text-slate-700">ممتاز! لا يوجد طلاب متجاوزون لحدود غياب الحرمان حالياً.</p>
            <p className="text-xs text-slate-400 mt-1">جميع طلاب هذا المقرر ضمن معدلات الحضور المنتظمة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-900 text-slate-200 font-bold">
                <tr>
                  <th className="p-3.5">اسم الطالب</th>
                  <th className="p-3.5">الرقم الجامعي</th>
                  <th className="p-3.5">الشعبة</th>
                  <th className="p-3.5 text-center">مرات الغياب</th>
                  <th className="p-3.5 text-center">نسبة الغياب</th>
                  <th className="p-3.5 text-center">مستوى الإنذار</th>
                  <th className="p-3.5 text-center">إصدار خطاب إشعار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredStats.map((st) => (
                  <tr key={st.student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 font-bold text-slate-800">{st.student.name}</td>
                    <td className="p-3.5 font-mono text-slate-600">{st.student.academicId}</td>
                    <td className="p-3.5 font-semibold text-slate-700">{st.student.section}</td>
                    <td className="p-3.5 text-center font-bold text-rose-700">{st.absentCount} محاضرة</td>
                    <td className="p-3.5 text-center font-bold">
                      <span className="bg-rose-100 text-rose-800 px-2.5 py-1 rounded-md text-[11px]">
                        %{st.absencePercentage}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      {st.warningStatus === 'deprived' ? (
                        <span className="bg-rose-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow-xs">
                          🛑 حرمان أكاديمي
                        </span>
                      ) : (
                        <span className="bg-amber-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow-xs">
                          ⚠️ إنذار غياب
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => handleOpenNoticeModal(st)}
                        className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs flex items-center space-x-1 space-x-reverse mx-auto active:scale-95 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>إصدار الخطاب الرسمي</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Official Notice Modal */}
      {selectedStats && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dir-rtl">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center space-x-2 space-x-reverse">
                <FileText className="w-5 h-5 text-emerald-600" />
                <span>إصدار إشعار غياب/حرمان رسمي: {selectedStats.student.name}</span>
              </h3>
              <button
                onClick={() => setSelectedStats(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
              <div><strong>الرقم الجامعي:</strong> {selectedStats.student.academicId}</div>
              <div><strong>المادة والشعبة:</strong> {selectedStats.course.name} ({selectedStats.student.section})</div>
              <div><strong>نسبة الغياب الحالية:</strong> %{selectedStats.absencePercentage} ({selectedStats.absentCount} محاضرة)</div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">نص الخطاب / الإشعار الرسمي:</label>
                <button
                  type="button"
                  onClick={handleAIDraftRequest}
                  disabled={isDraftingAI}
                  className="text-xs text-purple-700 hover:text-purple-900 font-bold flex items-center space-x-1 space-x-reverse"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isDraftingAI ? 'جارٍ الصياغة بالذكاء الاصطناعي...' : 'صياغة أسلوب احترافي بالذكاء الاصطناعي'}</span>
                </button>
              </div>
              <textarea
                rows={5}
                value={customNoticeText}
                onChange={(e) => setCustomNoticeText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs leading-relaxed focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedStats(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                إغلاق
              </button>

              <div className="flex items-center space-x-2 space-x-reverse">
                <button
                  type="button"
                  onClick={() => generateStudentWarningPDF(selectedStats, customNoticeText)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center space-x-1.5 space-x-reverse active:scale-95 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>تصدير الخطاب كـ PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
