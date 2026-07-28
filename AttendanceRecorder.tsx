import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Student, AttendanceSession, Course, StudentAttendanceStats } from '../types';

/**
 * Exports JSON array to an Excel spreadsheet file (.xlsx)
 */
export function exportToExcel(filename: string, sheetName: string, data: Record<string, any>[]) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

/**
 * Downloads a sample Excel template for importing students
 */
export function downloadStudentImportTemplate() {
  const sampleData = [
    {
      'الرقم الجامعي': '44109988',
      'اسم الطالب': 'محمد علي القحطاني',
      'الشعبة': 'شعبة أ',
      'البريد الإلكتروني': 'mohamed@univ.edu.sa',
      'رقم الجوال': '0501112233'
    },
    {
      'الرقم الجامعي': '44107766',
      'اسم الطالب': 'سارة خالد الدوسري',
      'الشعبة': 'شعبة ب',
      'البريد الإلكتروني': 'sara.k@univ.edu.sa',
      'رقم الجوال': '0504445566'
    }
  ];

  exportToExcel('قالب_استيراد_الطلاب_مواظب', 'الطلاب', sampleData);
}

/**
 * Parses an uploaded Excel/CSV file to extract student roster
 */
export async function parseStudentExcelFile(file: File): Promise<Partial<Student>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result;
        const workbook = XLSX.read(buffer, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet);

        const parsedStudents: Partial<Student>[] = json.map((row, index) => {
          const academicId = String(row['الرقم الجامعي'] || row['الرقم الأكاديمي'] || row['ID'] || row['Academic ID'] || `STD-${index + 1}`);
          const name = String(row['اسم الطالب'] || row['الاسم'] || row['Name'] || row['Student Name'] || 'طالب جديد');
          const section = String(row['الشعبة'] || row['Section'] || 'شعبة أ');
          const email = row['البريد الإلكتروني'] || row['Email'] || '';
          const phone = row['رقم الجوال'] || row['الهاتف'] || row['Phone'] || '';

          return {
            academicId,
            name,
            section,
            email,
            phone
          };
        });

        resolve(parsedStudents);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
}

/**
 * Generates and prints/downloads an official PDF attendance report or warning letter
 */
export function exportAttendanceReportPDF(
  course: Course,
  session: AttendanceSession,
  students: Student[]
) {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4'
  });

  // Title and header
  doc.setFontSize(18);
  doc.text('مُواظِب - تقرير تحضير المحاضرة', 105, 15, { align: 'center' });

  doc.setFontSize(11);
  doc.text(`اسم المادة: ${course.name} (${course.code})`, 190, 25, { align: 'right' });
  doc.text(`الشعبة: ${session.section}`, 190, 32, { align: 'right' });
  doc.text(`تاريخ المحاضرة: ${session.date} - ${session.time}`, 190, 39, { align: 'right' });
  doc.text(`موضوع المحاضرة: ${session.topic || 'غير محدد'}`, 190, 46, { align: 'right' });

  const tableRows = students.map((std, idx) => {
    const rec = session.records.find((r) => r.studentId === std.id);
    let statusText = 'غير محدد';
    if (rec?.status === 'present') statusText = 'حاضر';
    else if (rec?.status === 'absent') statusText = 'غائب';
    else if (rec?.status === 'late') statusText = 'متأخر';
    else if (rec?.status === 'excused') statusText = 'بعذر';

    return [
      rec?.note || '-',
      statusText,
      std.section,
      std.name,
      std.academicId,
      idx + 1
    ];
  });

  autoTable(doc, {
    startY: 55,
    head: [['ملاحظات', 'الحالة', 'الشعبة', 'اسم الطالب', 'الرقم الجامعي', '#']],
    body: tableRows,
    styles: { halign: 'center', fontStyle: 'normal' },
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255] }
  });

  doc.save(`تقرير_حضور_${course.code}_${session.date}.pdf`);
}

/**
 * Generates an official warning letter PDF for a student reaching absence threshold
 */
export function generateStudentWarningPDF(stats: StudentAttendanceStats, customNoticeText?: string) {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4'
  });

  let statusTitle = 'إشعار تنبيه غياب';
  if (stats.warningStatus === 'deprived') statusTitle = '🛑 إشعار حرمان أكاديمي من المقرر';
  else if (stats.warningStatus === 'warning1') statusTitle = '⚠️ إشعار إنذار غياب (إنذار أول)';
  else if (stats.warningStatus === 'warning2') statusTitle = '⚠️ إشعار إنذار غياب (إنذار ثانٍ)';

  // Header Box
  doc.setFillColor(241, 245, 249);
  doc.rect(10, 10, 190, 30, 'F');

  doc.setFontSize(16);
  doc.text('جامعة / مؤسسة تعليمية - الشؤون الأكاديمية', 105, 20, { align: 'center' });
  doc.setFontSize(14);
  doc.text(statusTitle, 105, 30, { align: 'center' });

  doc.setFontSize(11);
  const today = new Date().toLocaleDateString('ar-SA');
  doc.text(`التاريخ: ${today}`, 190, 48, { align: 'right' });

  // Student details block
  doc.text(`اسم الطالب: ${stats.student.name}`, 190, 58, { align: 'right' });
  doc.text(`الرقم الجامعي: ${stats.student.academicId}`, 190, 65, { align: 'right' });
  doc.text(`الشعبة: ${stats.student.section}`, 190, 72, { align: 'right' });
  doc.text(`المقرر الدراسي: ${stats.course.name} (${stats.course.code})`, 190, 79, { align: 'right' });

  // Stats table
  autoTable(doc, {
    startY: 88,
    head: [['نسبة الغياب الحالية', 'حد الحرمان', 'حد الإنذار', 'عدد مرات الغياب', 'المحاضرات المنعقدة']],
    body: [[
      `%${stats.absencePercentage}`,
      `%${stats.course.deprivationThresholdPercent}`,
      `%${stats.course.warningThresholdPercent}`,
      `${stats.absentCount} محاضرة`,
      `${stats.totalSessions} محاضرة`
    ]],
    styles: { halign: 'center' },
    headStyles: { fillColor: [15, 23, 42] }
  });

  // Notice Body text
  const finalY = (doc as any).lastAutoTable.finalY || 120;
  doc.setFontSize(10);

  const defaultNotice = customNoticeText || 
    `نفيدكم بأنه نظراً لتجاوزكم نسبة الغياب المسموح بها في مقرر (${stats.course.name})، فقد تقرر إصدار هذا الإشعار. نرجو التواصل مع أستاذ المادة والمرشد الأكاديمي لتسوية الوضع الأكاديمي وتفادي الحرمان النهائي من خوض الاختبارات النهائية.`;

  const splitNotice = doc.splitTextToSize(defaultNotice, 180);
  doc.text(splitNotice, 190, finalY + 15, { align: 'right' });

  // Signatures
  doc.text('أستاذ المقرر: ..............................', 180, finalY + 60, { align: 'right' });
  doc.text('توقيع المرشد الأكاديمي: ..............................', 70, finalY + 60, { align: 'right' });

  doc.save(`إشعار_${stats.student.name}_${stats.course.code}.pdf`);
}
