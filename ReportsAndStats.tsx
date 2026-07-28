import React from 'react';
import { 
  CheckCircle2, 
  Users, 
  BookOpen, 
  BarChart3, 
  AlertTriangle, 
  Sparkles, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  GraduationCap,
  Plus,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { Course, SyncStatus, AuthUser } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  courses: Course[];
  selectedCourseId: string;
  setSelectedCourseId: (id: string) => void;
  syncStatus: SyncStatus;
  onSyncTrigger: () => void;
  onQuickAddSession: () => void;
  currentUser: AuthUser | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  courses,
  selectedCourseId,
  setSelectedCourseId,
  syncStatus,
  onSyncTrigger,
  onQuickAddSession,
  currentUser,
  onLogout
}) => {
  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  const navItems = [
    { id: 'attendance', label: 'تسجيل الحضور', icon: CheckCircle2 },
    { id: 'students', label: 'قوائم الطلاب', icon: Users },
    { id: 'courses', label: 'المواد والشعب', icon: BookOpen },
    { id: 'reports', label: 'التقارير والإحصائيات', icon: BarChart3 },
    { id: 'warnings', label: 'تنبيهات الحرمان', icon: AlertTriangle, badge: 'تلقائي' },
    { id: 'ai', label: 'المستشار الذكي', icon: Sparkles, highlight: true }
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md dir-rtl">
      {/* Top Banner Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-900 font-bold shadow-lg">
            <GraduationCap className="w-6 h-6 text-slate-900" />
          </div>
          <div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <h1 className="text-xl font-black tracking-tight text-white">مُواظِب</h1>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                نظام الحضور والغياب الذكي
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              منصة الأستاذ والمشرف لإدارة الطلاب والتقارير الأكاديمية
            </p>
          </div>
        </div>

        {/* Right Action Controls: Course Selector + Sync Status */}
        <div className="flex items-center space-x-3 space-x-reverse flex-wrap gap-2">
          {/* Active Course Selector */}
          <div className="flex items-center bg-slate-800/90 rounded-lg p-1 border border-slate-700">
            <span className="text-xs text-slate-400 px-2 font-medium">المادة:</span>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="bg-slate-900 text-slate-200 text-xs font-semibold rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 border border-slate-700 cursor-pointer"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name} ({course.code})
                </option>
              ))}
            </select>
          </div>

          {/* Cloud Sync Status Indicator */}
          <button
            onClick={onSyncTrigger}
            title="انقر لتنفيذ المزامنة السحابية الفورية"
            className={`flex items-center space-x-1.5 space-x-reverse px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border ${
              syncStatus === 'synced'
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/60'
                : syncStatus === 'syncing'
                ? 'bg-amber-950/60 text-amber-300 border-amber-800/60 animate-pulse'
                : 'bg-blue-950/60 text-blue-300 border-blue-800/60 hover:bg-blue-900/60'
            }`}
          >
            {syncStatus === 'synced' ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">مُتزامن سحابياً</span>
              </>
            ) : syncStatus === 'syncing' ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span>جارٍ المزامنة...</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">حفظ محلي (محلياً)</span>
              </>
            )}
          </button>

          {/* Quick Take Attendance Button */}
          <button
            onClick={onQuickAddSession}
            className="flex items-center space-x-1 space-x-reverse bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>محاضرة جديدة</span>
          </button>

          {/* User Profile Badge & Logout */}
          {currentUser && (
            <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700/80 rounded-xl p-1.5 px-2.5 shrink-0">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-right hidden sm:block min-w-0">
                  <div className="text-xs font-bold text-slate-200 leading-snug truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-snug">
                    {currentUser.department}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                title="تسجيل الخروج"
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 rounded-lg transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-slate-950/80 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 space-x-reverse overflow-x-auto py-2 scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 space-x-reverse px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md'
                      : item.highlight
                      ? 'bg-gradient-to-r from-purple-900/40 to-indigo-900/40 text-purple-200 border border-purple-500/30 hover:bg-purple-900/60'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-purple-300' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="mr-1 text-[9px] bg-red-500/30 text-red-300 px-1.5 py-0.5 rounded border border-red-500/40">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};
