import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Inbox,
  Search,
  Filter,
  ArrowUpDown,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Bot,
  FileText,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  Download,
} from 'lucide-react';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

export default function Submissions() {
  const navigate = useNavigate();
  const { submissions } = useData();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [plagiarismFilter, setPlagiarismFilter] = useState('All');
  const [aiFilter, setAiFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');

  // Unique assignments for filter
  const uniqueAssignments = [
    'All',
    ...Array.from(new Set(submissions.map((s) => s.assignmentTitle))),
  ];

  // Filtering & Sorting
  const filteredSubmissions = submissions
    .filter((s) => {
      const matchesSearch =
        s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.assignmentTitle.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesAssignment =
        assignmentFilter === 'All' || s.assignmentTitle === assignmentFilter;

      const matchesStatus =
        statusFilter === 'All' || s.status === statusFilter;

      let matchesPlag = true;
      if (plagiarismFilter === 'Low') matchesPlag = s.plagiarismSimilarity < 10;
      if (plagiarismFilter === 'Moderate')
        matchesPlag = s.plagiarismSimilarity >= 10 && s.plagiarismSimilarity <= 25;
      if (plagiarismFilter === 'High') matchesPlag = s.plagiarismSimilarity > 25;

      let matchesAi = true;
      if (aiFilter === 'Low') matchesAi = s.aiProbability < 20;
      if (aiFilter === 'Moderate')
        matchesAi = s.aiProbability >= 20 && s.aiProbability <= 50;
      if (aiFilter === 'High') matchesAi = s.aiProbability > 50;

      return (
        matchesSearch &&
        matchesAssignment &&
        matchesStatus &&
        matchesPlag &&
        matchesAi
      );
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.submissionDate) - new Date(a.submissionDate);
      }
      if (sortBy === 'date-asc') {
        return new Date(a.submissionDate) - new Date(b.submissionDate);
      }
      if (sortBy === 'score-desc') {
        return (b.approvedScore ?? b.suggestedScore) - (a.approvedScore ?? a.suggestedScore);
      }
      if (sortBy === 'plag-desc') {
        return b.plagiarismSimilarity - a.plagiarismSimilarity;
      }
      if (sortBy === 'ai-desc') {
        return b.aiProbability - a.aiProbability;
      }
      return 0;
    });

  const exportSubmissionsCSV = () => {
    const headers = [
      'Student Name',
      'Student ID',
      'Assignment',
      'Submission Date',
      'File Name',
      'Suggested Score',
      'Approved Score',
      'Plagiarism Match %',
      'AI Probability %',
      'Status',
    ];
    const rows = filteredSubmissions.map((s) => [
      `"${s.studentName}"`,
      s.studentId,
      `"${s.assignmentTitle}"`,
      s.submissionDate,
      s.fileName,
      s.suggestedScore,
      s.approvedScore ?? 'N/A',
      `${s.plagiarismSimilarity}%`,
      `${s.aiProbability}%`,
      s.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `gradeguard_submissions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Exported submissions list as CSV');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Submissions Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review student papers and code, inspect similarity scores, and launch the AI grading terminal.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={exportSubmissionsCSV}
            icon={Download}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Sparkles}
            onClick={() => navigate('/grading')}
          >
            Launch Grading
          </Button>
        </div>
      </div>

      {/* Comprehensive Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-subtle space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name, ID, or file..."
              className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Quick Stats Pill */}
          <div className="text-xs text-slate-500 dark:text-slate-400 self-center">
            Showing <strong className="text-slate-900 dark:text-white">{filteredSubmissions.length}</strong> of{' '}
            {submissions.length} submissions
          </div>
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {/* Assignment Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
              Assignment
            </label>
            <select
              value={assignmentFilter}
              onChange={(e) => setAssignmentFilter(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            >
              {uniqueAssignments.map((a) => (
                <option key={a} value={a}>
                  {a === 'All' ? 'All Assignments' : a.length > 30 ? a.substring(0, 30) + '...' : a}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Evaluated">Evaluated</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Approved">Approved</option>
              <option value="Published">Published</option>
            </select>
          </div>

          {/* Plagiarism Risk */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
              Plagiarism Match
            </label>
            <select
              value={plagiarismFilter}
              onChange={(e) => setPlagiarismFilter(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            >
              <option value="All">All Levels</option>
              <option value="Low">Low (&lt;10%)</option>
              <option value="Moderate">Moderate (10-25%)</option>
              <option value="High">High Risk (&gt;25%)</option>
            </select>
          </div>

          {/* AI Probability */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
              AI Probability
            </label>
            <select
              value={aiFilter}
              onChange={(e) => setAiFilter(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            >
              <option value="All">All Levels</option>
              <option value="Low">Human-like (&lt;20%)</option>
              <option value="Moderate">Mixed (20-50%)</option>
              <option value="High">High AI Prob (&gt;50%)</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
              Sort Order
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="score-desc">Score: High to Low</option>
              <option value="plag-desc">Plagiarism: High to Low</option>
              <option value="ai-desc">AI Prob: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Submissions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-4">Assignment</th>
                <th className="py-3 px-4">Submission Date</th>
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Suggested Score</th>
                <th className="py-3 px-4">Plagiarism %</th>
                <th className="py-3 px-4">AI Prob %</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filteredSubmissions.map((sub) => {
                const isPlagHigh = sub.plagiarismSimilarity > 25;
                const isPlagModerate =
                  sub.plagiarismSimilarity >= 10 && sub.plagiarismSimilarity <= 25;

                const isAiHigh = sub.aiProbability > 50;
                const isAiModerate = sub.aiProbability >= 20 && sub.aiProbability <= 50;

                const isApproved = sub.status === 'Approved' || sub.status === 'Published';
                const displayScore = sub.approvedScore ?? sub.suggestedScore;

                return (
                  <tr
                    key={sub.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/grading/${sub.id}`)}
                  >
                    {/* Student */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 font-bold flex items-center justify-center text-xs shrink-0">
                          {sub.studentName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                            {sub.studentName}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {sub.studentId}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Assignment */}
                    <td className="py-3.5 px-4 max-w-[180px]">
                      <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {sub.assignmentTitle}
                      </p>
                    </td>

                    {/* Submission Date */}
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {sub.submissionDate}
                    </td>

                    {/* File Name */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        {sub.fileName}
                      </span>
                    </td>

                    {/* Suggested Score */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {displayScore}
                        </span>
                        <span className="text-[11px] text-slate-400">/{sub.maxScore}</span>
                        {isApproved && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold ml-1">
                            (Approved)
                          </span>
                        )}
                      </div>
                      <div className="w-16 bg-slate-100 dark:bg-slate-800 rounded-full h-1 mt-1 overflow-hidden">
                        <div
                          className="bg-brand-500 h-1 rounded-full"
                          style={{
                            width: `${(displayScore / sub.maxScore) * 100}%`,
                          }}
                        />
                      </div>
                    </td>

                    {/* Plagiarism % */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded ${
                          isPlagHigh
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                            : isPlagModerate
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        }`}
                      >
                        {isPlagHigh && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                        {sub.plagiarismSimilarity}%
                      </span>
                    </td>

                    {/* AI Probability % */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded ${
                          isAiHigh
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                            : isAiModerate
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isAiHigh && <Bot className="w-3 h-3 text-blue-600" />}
                        {sub.aiProbability}%
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={sub.status} size="sm" />
                    </td>

                    {/* Action buttons */}
                    <td
                      className="py-3.5 px-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate(`/grading/${sub.id}`)}
                          icon={Sparkles}
                        >
                          Grade
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/plagiarism/${sub.id}`)}
                          title="Originality Report"
                        >
                          <ShieldCheck className="w-4 h-4 text-slate-400 hover:text-brand-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/ai-detection/${sub.id}`)}
                          title="AI Detector"
                        >
                          <Bot className="w-4 h-4 text-slate-400 hover:text-blue-600" />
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
    </div>
  );
}
