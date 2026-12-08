import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  User,
  Settings as SettingsIcon,
  HelpCircle,
  LogOut,
  CheckCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';
import CommandPalette from '../common/CommandPalette';
import toast from 'react-hot-toast';

const routeTitles = {
  '/': { title: 'Dashboard', breadcrumb: 'Overview' },
  '/assignments': { title: 'Assignments', breadcrumb: 'Course Management' },
  '/submissions': { title: 'Submissions', breadcrumb: 'Student Submissions' },
  '/grading': { title: 'AI Grading Workstation', breadcrumb: 'Evaluation Engine' },
  '/plagiarism': { title: 'Plagiarism Checker', breadcrumb: 'Originality Report' },
  '/ai-detection': { title: 'AI Content Detection', breadcrumb: 'Synthetic Text Analysis' },
  '/analytics': { title: 'Analytics & Reports', breadcrumb: 'Performance Metrics' },
  '/gradebook': { title: 'Gradebook', breadcrumb: 'Academic Records' },
  '/settings': { title: 'Settings', breadcrumb: 'Preferences' },
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { settings } = useData();

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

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

  // Sample notifications
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'alert',
      title: 'Plagiarism Flag Alert',
      desc: 'Rohan Mehta submission matched 34% with online paper.',
      time: '12m ago',
      unread: true,
      path: '/plagiarism',
    },
    {
      id: 2,
      type: 'success',
      title: 'Batch Evaluation Complete',
      desc: '18 submissions for "Neural Network Architectures" evaluated.',
      time: '1h ago',
      unread: true,
      path: '/submissions',
    },
    {
      id: 3,
      type: 'info',
      title: 'Pending Reviews Waiting',
      desc: '5 submissions awaiting final instructor approval.',
      time: '3h ago',
      unread: false,
      path: '/grading',
    },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentRoute =
    routeTitles[location.pathname] || {
      title: 'GradeGuard AI',
      breadcrumb: 'Portal',
    };

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success('All notifications marked as read');
  };

  return (
    <>
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 sticky top-0 z-20 transition-colors">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Button & Breadcrumb */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onMenuClick}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium">
                <span>GradeGuard</span>
                <span>/</span>
                <span className="text-brand-600 dark:text-brand-400">
                  {currentRoute.breadcrumb}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-none mt-0.5">
                {currentRoute.title}
              </h1>
            </div>
          </div>

          {/* Center: Command Palette Trigger Bar */}
          <div
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden md:flex items-center flex-1 max-w-md mx-4 cursor-pointer"
          >
            <div className="relative w-full flex items-center bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-100 text-slate-400 text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-transparent hover:border-slate-300 dark:hover:border-slate-700 transition-all">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <span className="truncate">Search assignments, students, submissions...</span>
              <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 font-mono text-[10px] font-medium text-slate-500">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Student Portal Link */}
            <a
              href="/submit"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-brand-700 dark:text-brand-300 border border-blue-200/80 dark:border-blue-800/80 transition-all shadow-2xs mr-1"
              title="Open Student Submission Portal in a new tab"
            >
              <span>Student Portal</span>
              <ExternalLink className="w-3 h-3 text-brand-500" />
            </a>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? (
                <Moon className="w-4.5 h-4.5" />
              ) : (
                <Sun className="w-4.5 h-4.5 text-amber-400" />
              )}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-xl shadow-elevated border border-slate-200/90 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 font-semibold px-1.5 py-0.5 rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate(item.path);
                        }}
                        className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors flex items-start gap-3 ${
                          item.unread ? 'bg-brand-50/30 dark:bg-brand-950/20' : ''
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {item.type === 'alert' && (
                            <AlertTriangle className="w-4 h-4 text-rose-500" />
                          )}
                          {item.type === 'success' && (
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                          )}
                          {item.type === 'info' && (
                            <Clock className="w-4 h-4 text-brand-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {item.time}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 text-center">
                    <button
                      onClick={() => {
                        setNotificationsOpen(false);
                        navigate('/submissions');
                      }}
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      View All Activity →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-linear-to-tr from-brand-600 to-sky-500 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                  {getInitials(settings?.fullName)}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-elevated border border-slate-200/90 dark:border-slate-800 py-1.5 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {settings?.fullName || 'Prof. David Miller'}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {settings?.email || 'd.miller@stanford.edu'}
                    </p>
                    <span className="inline-block mt-1 text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded font-medium">
                      {settings?.academicTitle || 'Faculty Admin'}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      Teacher Profile
                    </button>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
                    >
                      <SettingsIcon className="w-4 h-4 text-slate-400" />
                      Preferences
                    </button>
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noreferrer"
                      className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
                    >
                      <HelpCircle className="w-4 h-4 text-slate-400" />
                      Documentation & Help
                    </a>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        toast.success('Session reset');
                        navigate('/');
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ⌘K Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </>
  );
}
