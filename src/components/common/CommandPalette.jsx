import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Inbox,
  Sparkles,
  ShieldCheck,
  Bot,
  BarChart3,
  Award,
  Settings,
  ArrowRight,
  User,
  FileText,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../../context/DataContext';

export default function CommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { assignments, submissions } = useData();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Keyboard shortcut listener (⌘K / Ctrl+K & Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose ? onClose(!isOpen) : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Quick navigation pages
  const pages = [
    { title: 'Dashboard', path: '/', icon: Sparkles, category: 'Navigation' },
    { title: 'Assignments', path: '/assignments', icon: BookOpen, category: 'Navigation' },
    { title: 'Submissions Queue', path: '/submissions', icon: Inbox, category: 'Navigation' },
    { title: 'AI Grading Workstation', path: '/grading', icon: Sparkles, category: 'Navigation' },
    { title: 'Plagiarism Checker', path: '/plagiarism', icon: ShieldCheck, category: 'Navigation' },
    { title: 'AI Content Detection', path: '/ai-detection', icon: Bot, category: 'Navigation' },
    { title: 'Analytics & Reports', path: '/analytics', icon: BarChart3, category: 'Navigation' },
    { title: 'Digital Gradebook', path: '/gradebook', icon: Award, category: 'Navigation' },
    { title: 'Settings & Preferences', path: '/settings', icon: Settings, category: 'Navigation' },
  ];

  // Search items: pages, assignments, submissions
  const allItems = [
    ...pages,
    ...assignments.map((a) => ({
      title: a.title,
      subtitle: `${a.subject} • ${a.totalMarks} marks`,
      path: '/assignments',
      icon: BookOpen,
      category: 'Assignments',
    })),
    ...submissions.map((s) => ({
      title: s.studentName,
      subtitle: `${s.assignmentTitle} (Score: ${s.approvedScore ?? s.suggestedScore}/100)`,
      path: `/grading/${s.id}`,
      icon: User,
      category: 'Students & Submissions',
    })),
  ];

  const filteredItems = query.trim()
    ? allItems.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(query.toLowerCase())) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : pages;

  const handleSelect = (item) => {
    navigate(item.path);
    onClose();
    setQuery('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Palette Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.15 }}
            className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-elevated border border-slate-200 dark:border-slate-800 overflow-hidden z-10"
          >
            {/* Search Input Bar */}
            <div className="relative border-b border-slate-100 dark:border-slate-800 flex items-center px-4 py-3.5">
              <Search className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, assignment, or student name..."
                className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredItems.length > 0 ? (
                filteredItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={index}
                      onClick={() => handleSelect(item)}
                      className="group flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 group-hover:bg-brand-50 group-hover:text-brand-600 dark:group-hover:bg-brand-950/60 dark:group-hover:text-brand-300 transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="text-[11px] text-slate-400 truncate">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          {item.category}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-600 transition-colors" />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No matching results for "{query}"
                </div>
              )}
            </div>

            {/* Footer Navigation hints */}
            <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between text-[11px] text-slate-400">
              <span>Press <strong>ESC</strong> to close</span>
              <span><strong>↑ ↓</strong> to navigate • <strong>↵</strong> to select</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

