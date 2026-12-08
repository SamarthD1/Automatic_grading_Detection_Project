import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  MoreVertical,
  Edit2,
  Trash2,
  FileText,
  Sliders,
  Sparkles,
  ArrowUpDown,
  LayoutGrid,
  Table as TableIcon,
  Share2,
  ExternalLink,
} from 'lucide-react';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import AssignmentModal from '../components/assignments/AssignmentModal';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

export default function Assignments() {
  const navigate = useNavigate();
  const { assignments, saveAssignment, deleteAssignment } = useData();

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('deadline-asc'); // deadline-asc, deadline-desc, marks-desc
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);

  const handleSaveAssignment = (assignmentData) => {
    saveAssignment(assignmentData);
    if (editingAssignment) {
      toast.success(`Updated assignment "${assignmentData.title}"`);
    } else {
      toast.success(`Created assignment "${assignmentData.title}" with custom rubrics!`);
    }
    setEditingAssignment(null);
  };

  const handleDeleteAssignment = (id, title) => {
    if (window.confirm(`Are you sure you want to delete assignment "${title}"?`)) {
      deleteAssignment(id);
      toast.success('Assignment deleted successfully');
    }
  };

  const handleEditAssignment = (assignment) => {
    setEditingAssignment(assignment);
    setModalOpen(true);
  };

  // Unique subjects for filter dropdown
  const uniqueSubjects = [
    'All',
    ...Array.from(new Set(assignments.map((a) => a.subject))),
  ];

  // Filtering & Sorting
  const filteredAssignments = assignments
    .filter((a) => {
      const matchesSearch =
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSubject = subjectFilter === 'All' || a.subject === subjectFilter;
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;

      return matchesSearch && matchesSubject && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'deadline-asc') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'deadline-desc') {
        return new Date(b.dueDate) - new Date(a.dueDate);
      }
      if (sortBy === 'marks-desc') {
        return b.totalMarks - a.totalMarks;
      }
      return 0;
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Assignments & Course Rubrics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create course assignments, configure weighted AI evaluation rubrics, and track submissions.
          </p>
        </div>

        <Button
          variant="primary"
          icon={Plus}
          onClick={() => {
            setEditingAssignment(null);
            setModalOpen(true);
          }}
        >
          Create Assignment
        </Button>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, subject, or prompt..."
            className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Subject Filter */}
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          >
            {uniqueSubjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'All' ? 'All Subjects' : sub}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Grading">Grading</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="deadline-asc">Deadline: Earliest First</option>
            <option value="deadline-desc">Deadline: Latest First</option>
            <option value="marks-desc">Total Marks: High to Low</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 shadow-2xs'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-brand-600 shadow-2xs'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Table view"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredAssignments.map((assignment) => {
            const submissionPercent = Math.round(
              (assignment.submittedCount / assignment.studentCount) * 100
            );

            return (
              <div
                key={assignment.id}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle hover:shadow-card transition-all p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Subject & Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2.5 py-0.5 rounded-full truncate">
                      {assignment.subject}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        assignment.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : assignment.status === 'Grading'
                          ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300'
                          : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {assignment.status}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors line-clamp-2">
                    {assignment.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {assignment.description}
                  </p>

                  {/* Rubric Criteria Chips */}
                  <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      <span className="font-semibold flex items-center gap-1">
                        <Sliders className="w-3.5 h-3.5 text-brand-500" />
                        Rubric Criteria ({assignment.rubrics?.length || 0})
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {assignment.totalMarks} Marks
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {assignment.rubrics?.slice(0, 3).map((r) => (
                        <span
                          key={r.id}
                          className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-medium"
                        >
                          {r.name.split(' ')[0]} ({r.weight}%)
                        </span>
                      ))}
                      {(assignment.rubrics?.length || 0) > 3 && (
                        <span className="text-[10px] text-slate-400 font-medium self-center pl-1">
                          +{assignment.rubrics.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Submission Progress */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        Submissions Received
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {assignment.submittedCount} / {assignment.studentCount} ({submissionPercent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-brand-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${submissionPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Meta: Due Date & Allowed Formats */}
                  <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Due {assignment.dueDate}
                    </span>
                    <span className="font-mono text-[10px] uppercase">
                      {assignment.allowedFormats?.join(' • ') || 'PDF'}
                    </span>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/submit/${assignment.id}`;
                        navigator.clipboard.writeText(url);
                        toast.success('Student submission portal link copied!');
                      }}
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Copy Student Submission Link"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleEditAssignment(assignment)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      title="Edit Assignment"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteAssignment(assignment.id, assignment.title)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Delete Assignment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate('/submissions')}
                    icon={FileText}
                  >
                    View Submissions
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-6">Assignment</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Total Marks</th>
                  <th className="py-3 px-4">Progress</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredAssignments.map((a) => (
                  <tr
                    key={a.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-6 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {a.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {a.rubrics?.length || 0} rubric criteria configured
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {a.subject}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      {a.totalMarks} pts
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-brand-500 h-1.5 rounded-full"
                            style={{
                              width: `${(a.submittedCount / a.studentCount) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {a.submittedCount}/{a.studentCount}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {a.dueDate}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          a.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : a.status === 'Grading'
                            ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300'
                            : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            const url = `${window.location.origin}/submit/${a.id}`;
                            navigator.clipboard.writeText(url);
                            toast.success('Student submission portal link copied!');
                          }}
                          className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40 rounded-lg transition-colors cursor-pointer"
                          title="Copy Student Submission Link"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEditAssignment(a)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate('/submissions')}
                        >
                          Submissions
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assignment Creation & Rubric Configurator Modal */}
      <AssignmentModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingAssignment(null);
        }}
        onSave={handleSaveAssignment}
        initialData={editingAssignment}
      />
    </div>
  );
}
