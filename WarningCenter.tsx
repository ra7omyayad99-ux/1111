import React, { useState } from 'react';
import { 
  UserPlus, 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Search, 
  Edit3, 
  Trash2, 
  Users, 
  X, 
  Check, 
  Mail, 
  Phone, 
  AlertCircle 
} from 'lucide-react';
import { Student, AppData, Course } from '../types';
import { 
  downloadStudentImportTemplate, 
  parseStudentExcelFile, 
  exportToExcel 
} from '../utils/exportUtils';
import { calculateStudentStats } from '../utils/storage';

interface StudentManagerProps {
  appData: AppData;
  selectedCourseId: string;
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onBatchImportStudents: (students: Student[]) => void;
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  appData,
  selectedCourseId,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onBatchImportStudents
}) => {
  const currentCourse = appData.courses.find((c) => c.id === selectedCourseId) || appData.courses[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('الكل');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Add/Edit Form state
  const [formName, setFormName] = useState('');
  const [formAcademicId, setFormAcademicId] = useState('');
  const [formSection, setFormSection] = useState('شعبة أ');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');

  // Batch import state
  const [importedPreview, setImportedPreview] = useState<Partial<Student>[]>([]);
  const [isParsingExcel, setIsParsingExcel] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Filter students
  const filteredStudents = appData.students.filter((student) => {
    if (sectionFilter !== 'الكل' && student.section !== sectionFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return student.name.toLowerCase().includes(q) || student.academicId.includes(q);
    }
    return true;
  });

  const openAddModal = () => {
    setEditingStudent(null);
    setFormName('');
    setFormAcademicId('');
    setFormSection(currentCourse?.sections[0] || 'شعبة أ');
    setFormEmail('');
    setFormPhone('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormName(student.name);
    setFormAcademicId(student.academicId);
    setFormSection(student.section);
    setFormEmail(student.email || '');
    setFormPhone(student.phone || '');
    setIsAddModalOpen(true);
  };

  const handleSaveStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formAcademicId.trim()) return;

    if (editingStudent) {
      onUpdateStudent({
        ...editingStudent,
        name: formName.trim(),
        academicId: formAcademicId.trim(),
        section: formSection,
        email: formEmail.trim(),
        phone: formPhone.trim()
      });
    } else {
      const newStudent: Student = {
        id: `std-${Date.now()}`,
        name: formName.trim(),
        academicId: formAcademicId.trim(),
        section: formSection,
        email: formEmail.trim(),
        phone: formPhone.trim()
      };
      onAddStudent(newStudent);
    }

    setIsAddModalOpen(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingExcel(true);
    setImportError(null);
    try {
      const parsed = await parseStudentExcelFile(file);
      setImportedPreview(parsed);
    } catch (err) {
      setImportError('حدث خطأ في قراءة ملف Excel. يرجى التأكد من اختيار ملف صالحة ومطابق للنموذج.');
    } finally {
      setIsParsingExcel(false);
    }
  };

  const handleConfirmBatchImport = () => {
    if (importedPreview.length === 0) return;

    const fullStudents: Student[] = importedPreview.map((p, idx) => ({
      id: `std-batch-${Date.now()}-${idx}`,
      name: p.name || 'طالب جديد',
      academicId: p.academicId || `${Date.now()}${idx}`,
      section: p.section || 'شعبة أ',
      email: p.email || '',
      phone: p.phone || ''
    }));

    onBatchImportStudents(fullStudents);
    setImportedPreview([]);
    setIsImportModalOpen(false);
  };

  const handleExportRosterToExcel = () => {
    const exportData = filteredStudents.map((s, idx) => {
      const stats = currentCourse ? calculateStudentStats(s, currentCourse, appData) : null;
      return {
        '#': idx + 1,
        'الاسم الكامل': s.name,
        'الرقم الجامعي': s.academicId,
        'الشعبة': s.section,
        'البريد الإلكتروني': s.email || '-',
        'رقم الجوال': s.phone || '-',
        'عدد المحاضرات الغائب فيها': stats?.absentCount || 0,
        'نسبة الحضور': `%${stats?.attendancePercentage || 100}`,
        'حالة التنبيه': stats?.warningStatus === 'deprived' ? 'محروم' : stats?.warningStatus === 'warning1' ? 'إنذار' : 'منتظم'
      };
    });

    exportToExcel(`قائمة_طلاب_${currentCourse?.code || 'المادة'}`, 'الطلاب', exportData);
  };

  return (
    <div className="space-y-6 dir-rtl">
      {/* Top Banner and Actions */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2 space-x-reverse">
            <Users className="w-6 h-6 text-blue-600" />
            <span>إدارة قوائم الطلاب ({filteredStudents.length} طالب)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            إضافة وتعديل الطلاب، أو استيراد دفعات كاملة من ملفات Excel بضغطة زر.
          </p>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse flex-wrap gap-2">
          {/* Add Student Button */}
          <button
            onClick={openAddModal}
            className="flex items-center space-x-1.5 space-x-reverse bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-xs transition-colors active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة طالب منفرد</span>
          </button>

          {/* Batch Import Excel Button */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center space-x-1.5 space-x-reverse bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-200 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            <span>استيراد جماعي (Excel/CSV)</span>
          </button>

          {/* Export Roster Excel */}
          <button
            onClick={handleExportRosterToExcel}
            className="flex items-center space-x-1.5 space-x-reverse bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>تصدير Excel</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            placeholder="ابحث بالاسم الكامل أو الرقم الجامعي..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg pr-9 pl-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
          >
            <option value="الكل">كل الشعب الدراسية</option>
            {currentCourse?.sections.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Users className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-slate-700">لا يوجد طلاب مسجلون في هذه الشعبة</p>
            <p className="text-xs text-slate-400 mt-1">اضغط على زر "إضافة طالب" أو "استيراد جماعي" لتعبئة القائمة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-900 text-slate-200 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">#</th>
                  <th className="p-3.5">اسم الطالب</th>
                  <th className="p-3.5">الرقم الجامعي</th>
                  <th className="p-3.5">الشعبة</th>
                  <th className="p-3.5">التواصل</th>
                  <th className="p-3.5 text-center">عدد الغيابات</th>
                  <th className="p-3.5 text-center">نسبة الحضور</th>
                  <th className="p-3.5 text-center">الحالة الأكاديمية</th>
                  <th className="p-3.5 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredStudents.map((student, idx) => {
                  const stats = currentCourse ? calculateStudentStats(student, currentCourse, appData) : null;

                  return (
                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3.5 text-slate-400 font-bold">{idx + 1}</td>
                      <td className="p-3.5 font-bold text-slate-800">{student.name}</td>
                      <td className="p-3.5 font-mono text-slate-600">{student.academicId}</td>
                      <td className="p-3.5">
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md font-bold text-[11px]">
                          {student.section}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-500">
                        <div className="space-y-0.5">
                          {student.email && (
                            <div className="flex items-center space-x-1 space-x-reverse text-[11px]">
                              <Mail className="w-3 h-3 text-slate-400" />
                              <span>{student.email}</span>
                            </div>
                          )}
                          {student.phone && (
                            <div className="flex items-center space-x-1 space-x-reverse text-[11px]">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{student.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-center font-bold text-slate-700">
                        {stats?.absentCount || 0} محاضرة
                      </td>
                      <td className="p-3.5 text-center font-bold">
                        <span className={`px-2 py-1 rounded-md text-[11px] ${
                          (stats?.attendancePercentage || 100) >= 85
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          %{stats?.attendancePercentage || 100}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        {stats?.warningStatus === 'deprived' ? (
                          <span className="bg-rose-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow-xs">
                            🛑 محروم
                          </span>
                        ) : stats?.warningStatus === 'warning1' ? (
                          <span className="bg-amber-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow-xs">
                            ⚠️ إنذار
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-800 font-semibold text-[10px] px-2 py-0.5 rounded-full">
                            منتظم
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center space-x-1 space-x-reverse">
                          <button
                            onClick={() => openEditModal(student)}
                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                            title="تعديل بيانات الطالب"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`هل أنت تأكد من حذف الطالب (${student.name})؟`)) {
                                onDeleteStudent(student.id);
                              }
                            }}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            title="حذف الطالب"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dir-rtl">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center space-x-2 space-x-reverse">
                <UserPlus className="w-5 h-5 text-emerald-600" />
                <span>{editingStudent ? 'تعديل بيانات طالب' : 'إضافة طالب جديد'}</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الطالب الكامل *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: عبدالمجيد أحمد الشهري"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الرقم الجامعي / الأكاديمي *</label>
                  <input
                    type="text"
                    required
                    placeholder="44100234"
                    value={formAcademicId}
                    onChange={(e) => setFormAcademicId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الشعبة الدراسية</label>
                  <select
                    value={formSection}
                    onChange={(e) => setFormSection(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
                  >
                    {currentCourse?.sections.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني (اختياري للإشعار)</label>
                <input
                  type="email"
                  placeholder="student@univ.edu.sa"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رقم الجوال (اختياري)</label>
                <input
                  type="text"
                  placeholder="050xxxxxxx"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end space-x-2 space-x-reverse border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  حفظ البيانات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Import Excel Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 dir-rtl">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center space-x-2 space-x-reverse">
                <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                <span>استيراد قائمة الطلاب من ملف Excel أو CSV</span>
              </h3>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Template Download Step */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-indigo-900 text-xs">تحميل قالب Excel الإسترشادي</h4>
                <p className="text-xs text-indigo-700 mt-0.5">
                  قم بتحميل ملف Excel النموذجي يحتوي على الأعمدة المطلوبة (اسم الطالب، الرقم الجامعي، الشعبة).
                </p>
              </div>
              <button
                type="button"
                onClick={downloadStudentImportTemplate}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0 flex items-center space-x-1 space-x-reverse shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>تحميل القالب النموذجي</span>
              </button>
            </div>

            {/* Upload Input */}
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50 transition-colors">
              <Upload className="w-10 h-10 mx-auto text-indigo-500 mb-2" />
              <p className="text-xs font-bold text-slate-700">اختر ملف Excel (.xlsx / .xls) أو CSV لقراءته تلقائياً</p>
              <p className="text-[11px] text-slate-400 mt-1">يجب أن يتضمن الملف أعمدة باسم الطالب والرقم الجامعي.</p>

              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileUpload}
                className="hidden"
                id="excel-file-upload-input"
              />
              <label
                htmlFor="excel-file-upload-input"
                className="inline-block mt-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer shadow-xs"
              >
                تصفح الملفات من جهازك
              </label>
            </div>

            {isParsingExcel && (
              <p className="text-xs text-center text-indigo-600 font-bold animate-pulse">
                جارٍ تحليل ومعالجة ملف Excel...
              </p>
            )}

            {importError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center space-x-2 space-x-reverse">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{importError}</span>
              </div>
            )}

            {/* Preview Parsed Data */}
            {importedPreview.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-bold text-xs text-slate-800">
                  معاينة البيانات المستخرجة ({importedPreview.length} طالب):
                </h4>
                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl text-xs">
                  <table className="w-full text-right">
                    <thead className="bg-slate-100 font-bold">
                      <tr>
                        <th className="p-2">الاسم</th>
                        <th className="p-2">الرقم الجامعي</th>
                        <th className="p-2">الشعبة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importedPreview.slice(0, 10).map((row, i) => (
                        <tr key={i}>
                          <td className="p-2">{row.name}</td>
                          <td className="p-2 font-mono">{row.academicId}</td>
                          <td className="p-2">{row.section}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="pt-3 flex items-center justify-end space-x-2 space-x-reverse border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={importedPreview.length === 0}
                onClick={handleConfirmBatchImport}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1.5 space-x-reverse"
              >
                <Check className="w-4 h-4" />
                <span>تأكيد وإضافة ({importedPreview.length}) طالب للقائمة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
