import React, { useState, useEffect } from 'react';
import {
  User,
  Building,
  Sliders,
  Bot,
  Bell,
  Palette,
  Shield,
  Save,
  RotateCcw,
  CheckCircle2,
  Moon,
  Sun,
  Lock,
} from 'lucide-react';
import Button from '../components/common/Button';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

const STORAGE_KEY_SETTINGS = 'gradeguard_settings_config';

const defaultSettings = {
  // Profile
  fullName: 'Prof. David Miller',
  email: 'd.miller@stanford.edu',
  academicTitle: 'Associate Professor of Computer Science',
  department: 'Computer Science Department',
  institution: 'Stanford University',
  bio: 'Specializing in Distributed Systems, Machine Learning Foundations, and Consensus Protocols.',

  // Institution
  academicTerm: 'Fall 2026',
  lmsIntegration: 'Canvas LMS',
  autoSyncGrades: true,

  // Grading
  defaultPassingScore: 70,
  autoApproveHighConfidence: false,
  rubricStrictness: 'balanced', // lenient, balanced, strict

  // AI Detection
  aiSensitivity: 'medium', // low, medium, high
  flagThresholdPercent: 50,
  ignoreProperCitations: true,

  // Notifications
  notifyHighPlagiarism: true,
  notifyHighAI: true,
  notifyBatchComplete: true,
  emailDigestFrequency: 'daily',

  // Security
  twoFactorAuth: true,
  sessionTimeout: '60',
};

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { settings, updateSettings } = useData();

  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState(() => ({ ...defaultSettings, ...settings }));

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    updateSettings(form);
    toast.success('Settings and preferences saved successfully');
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all settings to default values?')) {
      setForm(defaultSettings);
      updateSettings(defaultSettings);
      toast.success('Reset settings to factory defaults');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Teacher Profile', icon: User },
    { id: 'institution', label: 'Institution Info', icon: Building },
    { id: 'grading', label: 'Grading Preferences', icon: Sliders },
    { id: 'ai', label: 'AI Detection Parameters', icon: Bot },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'security', label: 'Security & Access', icon: Shield },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Settings & Faculty Preferences
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure instructor identity, LMS sync parameters, grading sensitivity, and appearance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleResetDefaults} icon={RotateCcw}>
            Reset Defaults
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave} icon={Save}>
            Save Changes
          </Button>
        </div>
      </div>

      {/* Main Settings Layout: Vertical Tabs + Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Tabs (3 Cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle p-2 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Form Content (9 Cols) */}
        <div className="lg:col-span-9 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle p-6">
          {/* TAB 1: TEACHER PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Teacher Profile
                </h3>
                <p className="text-xs text-slate-500">
                  Manage your academic identity displayed on evaluations and feedback sheets.
                </p>
              </div>

              {/* Avatar Preview */}
              <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="w-14 h-14 rounded-full bg-linear-to-tr from-brand-600 to-sky-500 text-white font-extrabold text-lg flex items-center justify-center shadow-subtle">
                  DM
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {form.fullName}
                  </h4>
                  <p className="text-xs text-slate-500">{form.academicTitle}</p>
                  <span className="inline-block mt-1 text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded font-medium">
                    Verified Faculty Member
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Faculty Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Academic Title
                  </label>
                  <input
                    type="text"
                    value={form.academicTitle}
                    onChange={(e) => handleChange('academicTitle', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Faculty Bio / Research Interests
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: INSTITUTION INFORMATION */}
          {activeTab === 'institution' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Institution & LMS Integration
                </h3>
                <p className="text-xs text-slate-500">
                  Connect your college portal and Learning Management System.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    University / College Name
                  </label>
                  <input
                    type="text"
                    value={form.institution}
                    onChange={(e) => handleChange('institution', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Current Academic Term
                  </label>
                  <input
                    type="text"
                    value={form.academicTerm}
                    onChange={(e) => handleChange('academicTerm', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    LMS Provider
                  </label>
                  <select
                    value={form.lmsIntegration}
                    onChange={(e) => handleChange('lmsIntegration', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="Canvas LMS">Canvas LMS</option>
                    <option value="Blackboard Learn">Blackboard Learn</option>
                    <option value="Google Classroom">Google Classroom</option>
                    <option value="Moodle Academic">Moodle Academic</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    LMS Synchronized & Active
                  </p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Direct sync with Stanford Canvas API v2.4 (OAuth 2.0 active).
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          )}

          {/* TAB 3: GRADING PREFERENCES */}
          {activeTab === 'grading' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Grading Engine Calibration
                </h3>
                <p className="text-xs text-slate-500">
                  Configure default thresholds, passing marks, and evaluation strictness.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Default Passing Score (%)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="90"
                    value={form.defaultPassingScore}
                    onChange={(e) => handleChange('defaultPassingScore', Number(e.target.value))}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Evaluation Strictness
                  </label>
                  <select
                    value={form.rubricStrictness}
                    onChange={(e) => handleChange('rubricStrictness', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="lenient">Lenient (Emphasize effort & conceptual breadth)</option>
                    <option value="balanced">Balanced (Standard college baseline)</option>
                    <option value="strict">Strict (Rigorous mathematical and citation scrutiny)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.autoApproveHighConfidence}
                    onChange={(e) => handleChange('autoApproveHighConfidence', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      Auto-stage evaluations with &gt;95% confidence
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      Immediately transition papers with 0 integrity alerts to Evaluated state.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 4: AI DETECTION PARAMETERS */}
          {activeTab === 'ai' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  AI Detection & Originality Preferences
                </h3>
                <p className="text-xs text-slate-500">
                  Tune statistical burstiness and perplexity sensitivity thresholds.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    AI Probability Alert Threshold ({form.flagThresholdPercent}%)
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="80"
                    value={form.flagThresholdPercent}
                    onChange={(e) => handleChange('flagThresholdPercent', Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg accent-brand-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>30% (Sensitive)</span>
                    <span>50% (Standard)</span>
                    <span>80% (Conservative)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Detection Sensitivity Tier
                  </label>
                  <select
                    value={form.aiSensitivity}
                    onChange={(e) => handleChange('aiSensitivity', e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="low">Low (Minimizes false positives for non-native English)</option>
                    <option value="medium">Medium (Recommended for academic papers)</option>
                    <option value="high">High (Maximum detection strictness)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.ignoreProperCitations}
                    onChange={(e) => handleChange('ignoreProperCitations', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      Exclude properly cited quotations from similarity count
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      Detects IEEE/ACM citation strings and discounts matched quotes automatically.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 5: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Alerts & Notification Preferences
                </h3>
                <p className="text-xs text-slate-500">
                  Control when GradeGuard AI triggers email and in-app notifications.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/80 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      High Plagiarism Match Alerts
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Notify immediately when a submission exceeds 25% similarity index.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.notifyHighPlagiarism}
                    onChange={(e) => handleChange('notifyHighPlagiarism', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/80 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      High AI Generation Flags
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Notify when a paper exceeds the synthetic text threshold.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.notifyHighAI}
                    onChange={(e) => handleChange('notifyHighAI', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/80 dark:border-slate-700 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Batch Evaluation Completed
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Receive an alert when an entire assignment queue finishes AI preprocessing.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.notifyBatchComplete}
                    onChange={(e) => handleChange('notifyBatchComplete', e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 6: APPEARANCE */}
          {activeTab === 'appearance' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Appearance & Workspace Theme
                </h3>
                <p className="text-xs text-slate-500">
                  Toggle interface visual styles for optimal grading comfort.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (theme === 'dark') toggleTheme();
                  }}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between h-28 transition-all ${
                    theme === 'light'
                      ? 'border-brand-600 bg-brand-50/40 dark:bg-brand-950/40 ring-2 ring-brand-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <Sun className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Light Theme (Default)
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Crisp, high-contrast academic workstation style.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (theme === 'light') toggleTheme();
                  }}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between h-28 transition-all ${
                    theme === 'dark'
                      ? 'border-brand-600 bg-brand-50/40 dark:bg-brand-950/40 ring-2 ring-brand-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <Moon className="w-5 h-5 text-sky-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Dark Theme
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Dimmed slate theme for low-light evening grading.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* TAB 7: SECURITY & ACCESS */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Security & Faculty Authentication
                </h3>
                <p className="text-xs text-slate-500">
                  Manage academic credential protection and audit logging.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Two-Factor Authentication (2FA)
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Enforce Stanford Duo Security 2FA on grade release and publishing.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Enforced
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      FERPA Student Data Compliance
                    </p>
                    <p className="text-[11px] text-slate-400">
                      All AI text inferences are sandboxed without training on student essays.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-brand-600 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-300 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800">
                    Compliant
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Form Save Button Footer */}
          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <Button variant="primary" size="md" onClick={handleSave} icon={Save}>
              Save Preferences
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
