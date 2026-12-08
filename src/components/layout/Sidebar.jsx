import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  BookOpen,
  Inbox,
  Sparkles,
  FileSearch,
  Bot,
  BarChart3,
  Award,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import toast from 'react-hot-toast';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Assignments', path: '/assignments', icon: BookOpen },
  { name: 'Submissions', path: '/submissions', icon: Inbox },
  { name: 'AI Grading', path: '/grading', icon: Sparkles, badge: 'AI' },
  { name: 'Plagiarism Checker', path: '/plagiarism', icon: FileSearch },
  { name: 'AI Content Detection', path: '/ai-detection', icon: Bot },
  { name: 'Analytics & Reports', path: '/analytics', icon: BarChart3 },
  { name: 'Gradebook', path: '/gradebook', icon: Award },
  { name: 'Settings', path: '/settings', icon: SettingsIcon },
];

export default function Sidebar({
  isCollapsed,
  setIsCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const navigate = useNavigate();
  const { settings } = useData();

  const handleLogout = () => {
    toast.success('Logged out successfully (demo session reset)');
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'DM';
    return name
      .replace(/^(Prof\.|Dr\.|Mr\.|Ms\.)\s*/i, '')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 transition-all duration-300">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 overflow-hidden group"
        >
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-sm shadow-brand-500/25 shrink-0 group-hover:bg-brand-700 transition-colors">
            <ShieldCheck className="w-5 h-5" />
          </div>
          {(!isCollapsed || mobileOpen) && (
            <div className="flex flex-col">
              <span className="font-bold text-base text-slate-900 dark:text-white tracking-tight leading-tight">
                GradeGuard<span className="text-brand-600 dark:text-brand-400"> AI</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
                Academic Integrity
              </span>
            </div>
          )}
        </NavLink>

        {/* Mobile close button */}
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 overflow-y-auto space-y-1">
        <div className="mb-2 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          {(!isCollapsed || mobileOpen) && 'Evaluation Station'}
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-2xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
              title={isCollapsed && !mobileOpen ? item.name : undefined}
            >
              <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-105" />
              {(!isCollapsed || mobileOpen) && (
                <span className="truncate">{item.name}</span>
              )}
              {item.badge && (!isCollapsed || mobileOpen) && (
                <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-300">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Desktop Collapse Toggle */}
      <div className="hidden lg:flex items-center justify-end px-3 py-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Teacher Profile Footer */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors">
          <div className="w-9 h-9 rounded-full bg-linear-to-tr from-brand-600 to-sky-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
            {getInitials(settings?.fullName)}
          </div>
          {(!isCollapsed || mobileOpen) && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {settings?.fullName || 'Prof. David Miller'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {settings?.email || 'd.miller@stanford.edu'}
              </p>
            </div>
          )}
          {(!isCollapsed || mobileOpen) && (
            <button
              onClick={handleLogout}
              className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block fixed top-0 bottom-0 left-0 z-30 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
