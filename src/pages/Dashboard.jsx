import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Inbox,
  Clock,
  TrendingUp,
  AlertTriangle,
  Bot,
  Zap,
  Plus,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Sliders,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import PerformanceChart from '../components/charts/PerformanceChart';
import SubmissionChart from '../components/charts/SubmissionChart';
import PlagiarismChart from '../components/charts/PlagiarismChart';

import {
  mockPerformanceData,
  mockSubmissionStatusData,
  mockOriginalityDistribution,
  mockRecentActivities,
} from '../data/mockAnalytics';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const navigate = useNavigate();
  const { submissions, saveAssignment } = useData();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Quick form state for Create Assignment modal
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentSubject, setAssignmentSubject] = useState('CS-229: Machine Learning');
  const [totalMarks, setTotalMarks] = useState(100);
  const [dueDate, setDueDate] = useState('2026-11-25');

  const handleCreateAssignmentSubmit = (e) => {
    e.preventDefault();
    if (!assignmentTitle.trim()) {
      toast.error('Please enter an assignment title');
      return;
    }
    saveAssignment({
      id: `ASN-${Date.now().toString().slice(-6)}`,
      title: assignmentTitle.trim(),
      subject: assignmentSubject,
      description: 'Created from Dashboard quick action.',
      instructions: 'Submit your work via the Student Portal.',
      totalMarks: Number(totalMarks) || 100,
      dueDate,
      status: 'Active',
      studentCount: 32,
      submittedCount: 0,
      allowedFormats: ['pdf', 'docx', 'txt', 'py'],
      rubrics: [
        { id: 'r1', name: 'Content Accuracy', weight: 40, maxScore: 40, description: 'Correctness of solution.' },
        { id: 'r2', name: 'Explanation & Clarity', weight: 35, maxScore: 35, description: 'Logical presentation.' },
        { id: 'r3', name: 'Formatting & Style', weight: 25, maxScore: 25, description: 'Clean formatting and citations.' },
      ],
    });
    toast.success(`Assignment "${assignmentTitle}" created!`);
    setCreateModalOpen(false);
    navigate('/assignments');
  };

  // Recent 6 submissions for the dashboard table
  const recentSubmissions = submissions.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* 1. Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300 border border-brand-200/60 dark:border-brand-800/80 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            AI Integrity Engine Active
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Good morning, Professor!
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Here's an overview of your academic evaluation activities across Stanford CS cohorts.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="secondary"
            onClick={() => navigate('/submissions')}
            icon={Inbox}
          >
            Review Queue
          </Button>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setCreateModalOpen(true)}
          >
            Create Assignment
          </Button>
        </div>
      </div>

      {/* 2. KPI Cards (6 metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Submissions"
          value="248"
          change="+14%"
          trend="up"
          description="vs last week"
          icon={Inbox}
          iconColor="text-brand-600 bg-brand-50 dark:bg-brand-950/50 dark:text-brand-400"
          onClick={() => navigate('/submissions')}
        />
        <StatCard
          title="Pending Reviews"
          value="32"
          change="-6%"
          trend="down"
          description="awaiting review"
          icon={Clock}
          iconColor="text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400"
          onClick={() => navigate('/submissions')}
        />
        <StatCard
          title="Avg Class Score"
          value="78.5%"
          change="+3.2%"
          trend="up"
          description="across cohorts"
          icon={TrendingUp}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
          onClick={() => navigate('/analytics')}
        />
        <StatCard
          title="Plagiarism Flags"
          value="12"
          change="-2"
          trend="down"
          description="4.8% flag rate"
          icon={AlertTriangle}
          iconColor="text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400"
          onClick={() => navigate('/plagiarism')}
        />
        <StatCard
          title="AI Content Flags"
          value="8"
          change="+1"
          trend="up"
          description=">60% synthetic prob"
          icon={Bot}
          iconColor="text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400"
          onClick={() => navigate('/ai-detection')}
        />
        <StatCard
          title="Avg Grading Time"
          value="2.4m"
          change="-68%"
          trend="up"
          description="min/document"
          icon={Zap}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
          onClick={() => navigate('/analytics')}
        />
      </div>

      {/* 3. Primary Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Assignment Performance Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Average student marks and top benchmarks over past assignments.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2.5 py-1 rounded-full self-start sm:self-auto">
              Cohort: Fall 2026
            </span>
          </div>
          <PerformanceChart data={mockPerformanceData} />
        </div>

        {/* Submission Status Donut Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Submission Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribution of reviewed, pending, and flagged papers.
            </p>
          </div>
          <SubmissionChart data={mockSubmissionStatusData} />
        </div>
      </div>

      {/* 4. Plagiarism Overview & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Plagiarism Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Plagiarism & Originality Index Distribution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Breakdown of submissions classified by semantic originality index.
              </p>
            </div>
            <button
              onClick={() => navigate('/plagiarism')}
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              Integrity Report <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <PlagiarismChart data={mockOriginalityDistribution} />
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Integrity Activity
            </h2>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Real-time
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 -mx-2 flex-1 overflow-y-auto max-h-72">
            {mockRecentActivities.map((act) => (
              <div key={act.id} className="p-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 rounded-lg transition-colors">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${act.tagColor}`}>
                    {act.tag}
                  </span>
                  <span className="text-[10px] text-slate-400">{act.time}</span>
                </div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                  {act.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                  {act.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Recent Submissions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Student Submissions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspect latest papers, suggested AI marks, and semantic originality scores.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/submissions')}
            icon={ExternalLink}
            iconPosition="right"
          >
            View All Submissions
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 sm:px-6">Student</th>
                <th className="py-3 px-4">Assignment</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Suggested Score</th>
                <th className="py-3 px-4">Originality</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 sm:px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {recentSubmissions.map((sub) => {
                const isHighRisk = sub.plagiarismSimilarity > 25;
                const isModerateRisk = sub.plagiarismSimilarity >= 10 && sub.plagiarismSimilarity <= 25;
                const originalityScore = 100 - sub.plagiarismSimilarity;

                return (
                  <tr
                    key={sub.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    {/* Student Info */}
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 font-bold flex items-center justify-center text-xs shrink-0">
                          {sub.studentName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {sub.studentName}
                          </p>
                          <p className="text-[11px] text-slate-400">{sub.studentId}</p>
                        </div>
                      </div>
                    </td>

                    {/* Assignment */}
                    <td className="py-3.5 px-4 max-w-[200px]">
                      <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {sub.assignmentTitle}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {sub.fileName}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {sub.submissionDate}
                    </td>

                    {/* Suggested Score */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {sub.approvedScore ?? sub.suggestedScore}
                        </span>
                        <span className="text-[10px] text-slate-400">/{sub.maxScore}</span>
                      </div>
                      <div className="w-20 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-1 overflow-hidden">
                        <div
                          className="bg-brand-500 h-1.5 rounded-full"
                          style={{
                            width: `${(sub.suggestedScore / sub.maxScore) * 100}%`,
                          }}
                        />
                      </div>
                    </td>

                    {/* Originality Score */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center font-semibold text-xs px-2 py-0.5 rounded-md ${
                          isHighRisk
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                            : isModerateRisk
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        }`}
                      >
                        {originalityScore}%
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {sub.plagiarismSimilarity}% match
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <StatusBadge status={sub.status} size="sm" />
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate(`/grading/${sub.id}`)}
                        >
                          Grade
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/plagiarism/${sub.id}`)}
                          title="Inspect Plagiarism"
                        >
                          <ShieldCheck className="w-4 h-4 text-slate-400 hover:text-brand-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. Quick Create Assignment Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Assignment"
        subtitle="Set up assignment parameters, guidelines, and evaluation rubrics."
      >
        <form onSubmit={handleCreateAssignmentSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Assignment Title *
            </label>
            <input
              type="text"
              required
              value={assignmentTitle}
              onChange={(e) => setAssignmentTitle(e.target.value)}
              placeholder="e.g. Distributed Consensus & Raft Architecture"
              className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subject / Course
              </label>
              <select
                value={assignmentSubject}
                onChange={(e) => setAssignmentSubject(e.target.value)}
                className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="CS-229: Machine Learning">CS-229: Machine Learning</option>
                <option value="CS-244B: Distributed Computing">CS-244B: Distributed Computing</option>
                <option value="CS-231N: Deep Learning for Vision">CS-231N: Deep Learning for Vision</option>
                <option value="CS-140: Operating Systems">CS-140: Operating Systems</option>
                <option value="CS-224N: Natural Language Processing">CS-224N: Natural Language Processing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Total Marks
              </label>
              <input
                type="number"
                min="10"
                max="500"
                value={totalMarks}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Submission Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="bg-brand-50/60 dark:bg-brand-950/40 p-3.5 rounded-xl border border-brand-100 dark:border-brand-900 text-xs text-brand-800 dark:text-brand-300 flex items-start gap-2.5">
            <Sliders className="w-4 h-4 shrink-0 mt-0.5 text-brand-600" />
            <div>
              <p className="font-semibold">Default Rubric Template Applied</p>
              <p className="text-[11px] opacity-90 mt-0.5">
                5 criteria (Content Accuracy, Understanding, Explanation, Examples, Mechanics) will be initialized. You can customize weights on the Assignments page.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Create & Configure Rubrics →
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
