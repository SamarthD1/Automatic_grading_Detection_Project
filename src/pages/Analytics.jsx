import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  ShieldCheck,
  Bot,
  Download,
  Calendar,
  Filter,
  CheckCircle2,
  Users,
  Award,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import Button from '../components/common/Button';
import StatCard from '../components/common/StatCard';
import toast from 'react-hot-toast';

// Analytics mock datasets
const scoreDistributionData = [
  { range: '90-100% (A)', students: 38, fill: '#10b981' },
  { range: '80-89% (B)', students: 84, fill: '#2563eb' },
  { range: '70-79% (C)', students: 62, fill: '#38bdf8' },
  { range: '60-69% (D)', students: 18, fill: '#f59e0b' },
  { range: '<60% (F)', students: 6, fill: '#ef4444' },
];

const assignmentComparisonData = [
  { name: 'CS-229: ML', avgScore: 81.4, submissions: 62, completion: 95 },
  { name: 'CS-244B: Dist. Sys', avgScore: 84.2, submissions: 48, completion: 92 },
  { name: 'CS-231N: Vision', avgScore: 78.6, submissions: 70, completion: 100 },
  { name: 'CS-140: OS Kernel', avgScore: 76.8, submissions: 45, completion: 100 },
  { name: 'CS-224N: NLP', avgScore: 79.5, submissions: 23, completion: 40 },
];

const integrityTrendsData = [
  { period: 'Week 1', plagiarismFlags: 5, aiFlags: 3, verifiedOriginal: 45 },
  { period: 'Week 2', plagiarismFlags: 7, aiFlags: 4, verifiedOriginal: 52 },
  { period: 'Week 3', plagiarismFlags: 3, aiFlags: 2, verifiedOriginal: 60 },
  { period: 'Week 4', plagiarismFlags: 8, aiFlags: 6, verifiedOriginal: 58 },
  { period: 'Week 5', plagiarismFlags: 4, aiFlags: 3, verifiedOriginal: 64 },
];

const gradingSpeedData = [
  { assignment: 'ASN 1', manualTime: 12.5, aiAssistedTime: 2.8 },
  { assignment: 'ASN 2', manualTime: 15.0, aiAssistedTime: 3.1 },
  { assignment: 'ASN 3', manualTime: 18.2, aiAssistedTime: 3.6 },
  { assignment: 'ASN 4', manualTime: 14.0, aiAssistedTime: 2.4 },
  { assignment: 'ASN 5', manualTime: 11.8, aiAssistedTime: 2.1 },
];

export default function Analytics() {
  const [dateRange, setDateRange] = useState('30d'); // 7d, 30d, 90d, all

  const handleExportCSV = () => {
    const headers = ['Assignment', 'Average Score (%)', 'Total Submissions', 'Completion Rate (%)'];
    const rows = assignmentComparisonData.map((d) => [
      `"${d.name}"`,
      d.avgScore,
      d.submissions,
      `${d.completion}%`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `gradeguard_academic_analytics_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Exported comprehensive analytics report as CSV');
  };

  return (
    <div className="space-y-8">
      {/* 1. Header with Date Filter & Export Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Academic Analytics & Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Cohort performance trends, turnaround speed metrics, and academic integrity incidence rates.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Date Filter */}
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-800">
            {[
              { key: '7d', label: '7 Days' },
              { key: '30d', label: '30 Days' },
              { key: '90d', label: '3 Months' },
              { key: 'all', label: 'All-Time' },
            ].map((btn) => (
              <button
                key={btn.key}
                onClick={() => setDateRange(btn.key)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                  dateRange === btn.key
                    ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 font-bold shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <Button variant="primary" size="sm" onClick={handleExportCSV} icon={Download}>
            Export Report
          </Button>
        </div>
      </div>

      {/* 2. Top Analytics KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Cohort Average"
          value="78.5%"
          change="+3.2%"
          trend="up"
          description="vs last semester"
          icon={TrendingUp}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
        />
        <StatCard
          title="Turnaround Speed"
          value="2.4 min"
          change="-78%"
          trend="up"
          description="grading time per doc"
          icon={Zap}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
        <StatCard
          title="Plagiarism Incidence"
          value="4.8%"
          change="-1.2%"
          trend="down"
          description="flagged submissions"
          icon={ShieldCheck}
          iconColor="text-brand-600 bg-brand-50 dark:bg-brand-950/50 dark:text-brand-400"
        />
        <StatCard
          title="Submission Rate"
          value="93.8%"
          change="+4.5%"
          trend="up"
          description="248 of 264 expected"
          icon={Award}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
      </div>

      {/* 3. Primary Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution Histogram */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Grade Score Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Number of students grouped across letter grade score ranges.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-brand-600 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-full">
              Bell Curve
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} vertical={false} />
                <XAxis dataKey="range" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val) => [`${val} Students`, 'Count']}
                />
                <Bar dataKey="students" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {scoreDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Assignment-Wise Comparison Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Assignment Performance Benchmarks
              </h2>
              <p className="text-xs text-slate-500">
                Average marks achieved across active Stanford course modules.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
              Target: 75%
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assignmentComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis domain={[60, 100]} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val) => [`${val}%`, 'Class Avg']}
                />
                <Bar dataKey="avgScore" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Secondary Charts: Integrity Incidence & Grading Speed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Integrity Flags Trend (Area Chart) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Integrity Alerts Trend Over Time
              </h2>
              <p className="text-xs text-slate-500">
                Weekly incidence of plagiarism alerts vs synthetic AI flags.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full">
              Flags Monitored
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={integrityTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} vertical={false} />
                <XAxis dataKey="period" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '11px', paddingBottom: '8px' }} />
                <Area
                  type="monotone"
                  dataKey="plagiarismFlags"
                  name="Plagiarism Flags"
                  stroke="#ef4444"
                  fill="#ef4444"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="aiFlags"
                  name="AI Content Flags"
                  stroke="#0284c7"
                  fill="#0284c7"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grading Speed: Manual vs AI Assisted (Line Chart) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Grading Speed: Manual vs GradeGuard AI
              </h2>
              <p className="text-xs text-slate-500">
                Average evaluation minutes per document demonstrating 75% efficiency gain.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-sky-600 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full">
              4.8x Faster
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gradingSpeedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} vertical={false} />
                <XAxis dataKey="assignment" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit="m" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val) => [`${val} min/doc`]}
                />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '11px', paddingBottom: '8px' }} />
                <Line
                  type="monotone"
                  dataKey="manualTime"
                  name="Manual Grading (Min)"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="aiAssistedTime"
                  name="GradeGuard AI (Min)"
                  stroke="#0284c7"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0284c7' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
