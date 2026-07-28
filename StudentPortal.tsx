import React, { useState } from 'react';
import { 
  Sparkles, 
  Brain, 
  RefreshCw, 
  Copy, 
  Check, 
  AlertCircle, 
  Lightbulb, 
  MessageSquareQuote,
  TrendingDown,
  UserX
} from 'lucide-react';
import { AppData } from '../types';
import { calculateStudentStats } from '../utils/storage';

interface AIAssistantModalProps {
  appData: AppData;
  selectedCourseId: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  appData,
  selectedCourseId
}) => {
  const currentCourse = appData.courses.find((c) => c.id === selectedCourseId) || appData.courses[0];

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Prepare stats data for AI analysis prompt
  const studentStats = appData.students
    .map((s) => currentCourse ? calculateStudentStats(s, currentCourse, appData) : null)
    .filter(Boolean);

  const atRiskStudents = studentStats
    .filter((st) => st?.warningStatus !== 'normal')
    .map((st) => ({
      name: st?.student.name,
      academicId: st?.student.academicId,
      section: st?.student.section,
      absentCount: st?.absentCount,
      absencePercentage: st?.absencePercentage,
      status: st?.warningStatus
    }));

  const statsSummary = {
    courseName: currentCourse?.name,
    courseCode: currentCourse?.code,
    totalExpectedLectures: currentCourse?.totalLectures,
    warningThreshold: currentCourse?.warningThresholdPercent,
    deprivationThreshold: currentCourse?.deprivationThresholdPercent,
    totalEnrolledStudents: appData.students.length,
    totalRecordedSessions: appData.sessions.filter((s) => s.courseId === currentCourse?.id).length,
    atRiskStudentsCount: atRiskStudents.length
  };

  const handleRunAIAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseName: currentCourse?.name,
          statsSummary,
          atRiskStudents
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.analysis) {
          setAiAnalysis(data.analysis);
        } else {
          setError(data.error || 'تعذر الحصول على تحليل الذكاء الاصطناعي.');
        }
      } else {
        const errJson = await response.json().catch(() => ({}));
        setError(errJson.error || 'حدث خطأ في الخادم أثناء تحليل الحضور.');
      }
    } catch (err: any) {
      setError(err.message || 'تعذر الاتصال بخدمة الذكاء الاصطناعي.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = () => {
    if (aiAnalysis) {
      navigator.clipboard.writeText(aiAnalysis);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="space-y-6 dir-rtl">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Sparkles className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-slate-800">مستشار الحضور والغياب الذكي (Gemini AI)</h2>
          </div>
          <p className="text-xs text-slate-500">
            تحليل ذكي وأنماط الغياب لمقرر ({currentCourse?.name})، واكتشاف مخاطر التسرب والتوصيات الأكاديمية.
          </p>
        </div>

        <button
          onClick={handleRunAIAnalysis}
          disabled={isLoading}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-xs flex items-center space-x-2 space-x-reverse shrink-0 active:scale-95 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'جارٍ تحليل البيانات...' : 'تشغيل التحليل الذكي الآن'}</span>
        </button>
      </div>

      {/* Overview Snapshot */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">المقرر المستهدف</span>
            <span className="font-bold text-slate-800 text-sm">{currentCourse?.name} ({currentCourse?.code})</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">الطلاب تحت طائلة الخطر</span>
            <span className="font-bold text-rose-600 text-sm">{atRiskStudents.length} طلاب</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">المحاضرات المنعقدة</span>
            <span className="font-bold text-indigo-700 text-sm">{statsSummary.totalRecordedSessions} محاضرة</span>
          </div>
        </div>
      </div>

      {/* AI Results Output Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 min-h-[300px]">
        {isLoading && (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="font-bold text-slate-800 text-sm">يقوم المستشار الذكي الآن بقراءة اتجاهات غياب الطلاب وتحليلها...</p>
            <p className="text-xs text-slate-400">سيتم توليد التشخيص والتوصيات الأكاديمية خلال ثوانٍ معدودة.</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center space-x-2 space-x-reverse">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!isLoading && !aiAnalysis && !error && (
          <div className="py-12 text-center text-slate-500 space-y-3 max-w-md mx-auto">
            <Brain className="w-12 h-12 text-purple-400 mx-auto" />
            <h3 className="font-bold text-slate-800 text-base">اضغط على "تشغيل التحليل الذكي الآن" لبدء التشخيص</h3>
            <p className="text-xs text-slate-400">
              يقوم نموذج الذكاء الاصطناعي بمقارنة معدلات حضور الشعب المحددة وتحديد الأسباب المحتملة للغياب واقتراح حلول مخصصة للأستاذ.
            </p>
          </div>
        )}

        {!isLoading && aiAnalysis && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2 space-x-reverse">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>التقرير والتحليل التوصيات الأكاديمية الصادر عن الذكاء الاصطناعي:</span>
              </h3>

              <button
                onClick={handleCopyText}
                className="flex items-center space-x-1 space-x-reverse text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-bold transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ التقرير'}</span>
              </button>
            </div>

            <div className="prose prose-slate max-w-none text-xs leading-relaxed whitespace-pre-wrap font-sans text-slate-800 bg-slate-50 p-5 rounded-xl border border-slate-200">
              {aiAnalysis}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
