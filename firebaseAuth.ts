import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Edit3, 
  Trash2, 
  Layers, 
  AlertTriangle, 
  X, 
  Check, 
  Users 
} from 'lucide-react';
import { Course, AppData } from '../types';

interface CourseManagerProps {
  appData: AppData;
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

export const CourseManager: React.FC<CourseManagerProps> = ({
  appData,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formTotalLectures, setFormTotalLectures] = useState(14);
  const [formWarningThreshold, setFormWarningThreshold] = useState(15);
  const [formDeprivationThreshold, setFormDeprivationThreshold] = useState(25);
  const [formSectionsText, setFormSectionsText] = useState('شعبة أ, شعبة ب');

  const openAddModal = () => {
    setEditingCourse(null);
    setFormName('');
    setFormCode('');
    setFormTotalLectures(14);
    setFormWarningThreshold(15);
    setFormDeprivationThreshold(25);
    setFormSectionsText('شعبة أ, شعبة ب');
    setIsModalOpen(true);
  };

  const openEditModal = (course: Course) => {
    setEditingCourse(course);
    setFormName(course.name);
    setFormCode(course.code);
    setFormTotalLectures(course.totalLectures);
    setFormWarningThreshold(course.warningThresholdPercent);
    setFormDeprivationThreshold(course.deprivationThresholdPercent);
    setFormSectionsText(course.sections.join(', '));
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCode.trim()) return;

    const sectionsArray = formSectionsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (editingCourse) {
      onUpdateCourse({
        ...editingCourse,
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        totalLectures: Number(formTotalLectures) || 14,
        warningThresholdPercent: Number(formWarningThreshold) || 15,
        deprivationThresholdPercent: Number(formDeprivationThreshold) || 25,
        sections: sectionsArray.length > 0 ? sectionsArray : ['شعبة أ']
      });
    } else {
      const newCourse: Course = {
        id: `course-${Date.now()}`,
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        totalLectures: Number(formTotalLectures) || 14,
        warningThresholdPercent: Number(formWarningThreshold) || 15,
        deprivationThresholdPercent: Number(formDeprivationThreshold) || 25,
        sections: sectionsArray.length > 0 ? sectionsArray : ['شعبة أ']
      };
      onAddCourse(newCourse);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 dir-rtl">
      {/* Top Header Banner */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2 space-x-reverse">
            <BookOpen className="w-6 h-6 text-blue-600" />
            <span>إدارة المواد والشعب وحدود الحرمان ({appData.courses.length} مواد)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            إضافة المواد والمقررات الدراسية وتحديد عدد المحاضرات المتوقعة ونسب الإنذار والحرمان.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center space-x-1.5 space-x-reverse bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-colors active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مادة دراسية جديدة</span>
        </button>
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {appData.courses.map((course) => {
          const courseSessions = appData.sessions.filter((s) => s.courseId === course.id);
          const enrolledStudentsCount = appData.students.length;

          return (
            <div
              key={course.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="bg-slate-900 text-emerald-400 font-mono font-bold text-xs px-2.5 py-1 rounded-lg">
                    {course.code}
                  </span>
                  <div className="flex items-center space-x-1 space-x-reverse">
                    <button
                      onClick={() => openEditModal(course)}
                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                      title="تعديل المادة"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {appData.courses.length > 1 && (
                      <button
                        onClick={() => {
                          if (confirm(`هل أنت تأكد من حذف المادة (${course.name})؟`)) {
                            onDeleteCourse(course.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="حذف المادة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="font-bold text-slate-800 text-base mt-3">{course.name}</h3>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between bg-slate-50 p-2 rounded-lg">
                    <span className="font-medium text-slate-500">إجمالي المحاضرات المتوقعة:</span>
                    <span className="font-bold text-slate-800">{course.totalLectures} محاضرة</span>
                  </div>

                  <div className="flex items-center justify-between bg-amber-50 p-2 rounded-lg text-amber-900">
                    <span className="font-medium flex items-center space-x-1 space-x-reverse">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>نسبة الإنذار الأول:</span>
                    </span>
                    <span className="font-bold">%{course.warningThresholdPercent} غياب</span>
                  </div>

                  <div className="flex items-center justify-between bg-rose-50 p-2 rounded-lg text-rose-900">
                    <span className="font-medium flex items-center space-x-1 space-x-reverse">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      <span>نسبة الحرمان الأكاديمي:</span>
                    </span>
                    <span className="font-bold">%{course.deprivationThresholdPercent} غياب</span>
                  </div>
                </div>

                {/* Sections List */}
                <div className="mt-4">
                  <span className="text-[11px] font-bold text-slate-500 block mb-1.5">الشعب المتاحة:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {course.sections.map((sec) => (
                      <span
                        key={sec}
                        className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-bold px-2.5 py-0.5 rounded-md"
                      >
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center space-x-1 space-x-reverse">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  <span>المحاضرات المنعقدة: <strong>{courseSessions.length}</strong></span>
                </span>
                <span className="flex items-center space-x-1 space-x-reverse">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>الطلاب المسجلون: <strong>{enrolledStudentsCount}</strong></span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dir-rtl">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center space-x-2 space-x-reverse">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <span>{editingCourse ? 'تعديل بيانات المادة' : 'إضافة مادة جديدة'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم المادة / المقرر *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: هندسة البرمجيات"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">رمز المادة *</label>
                  <input
                    type="text"
                    required
                    placeholder="CS301"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">إجمالي المحاضرات المتوقعة</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={formTotalLectures}
                    onChange={(e) => setFormTotalLectures(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">نسبة الإنذار الأول (%)</label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={formWarningThreshold}
                    onChange={(e) => setFormWarningThreshold(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">افتراضي: 15% من الساعات</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">نسبة الحرمان من الاختبار (%)</label>
                  <input
                    type="number"
                    min={10}
                    max={50}
                    value={formDeprivationThreshold}
                    onChange={(e) => setFormDeprivationThreshold(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">افتراضي: 25% حرمان</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الشعب الدراسية (مفصولة بفاصلة)
                </label>
                <input
                  type="text"
                  placeholder="شعبة أ, شعبة ب, شعبة ج"
                  value={formSectionsText}
                  onChange={(e) => setFormSectionsText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2 space-x-reverse border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center space-x-1 space-x-reverse"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ المادة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
