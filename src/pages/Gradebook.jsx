import React, { useState, useEffect } from 'react';
import {
  Award,
  Search,
  Filter,
  Download,
  Send,
  Edit2,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Sliders,
  ShieldCheck,
} from 'lucide-react';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { mockStudents } from '../data/mockStudents';
import { mockAssignments } from '../data/mockAssignments';
import { useData } from '../context/DataContext';
import toast from 'react-hot-toast';

const STORAGE_KEY_GRADEBOOK = 'gradeguard_gradebook_records';

// Initial grade ledger combining students with scores across assignments
const initialGradebookRecords = [
  {
    studentId: 'STU-1001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@stanford.edu',
    department: 'Computer Science',
    grades: {
      'ASN-2024-01': { score: 82, status: 'Approved' },
      'ASN-2024-02': { score: 85, status: 'Approved' },
      'ASN-2024-03': { score: 80, status: 'Published' },
      'ASN-2024-04': { score: 78, status: 'Published' },
      'ASN-2024-05': { score: 84, status: 'Pending' },
    },
  },
  {
    studentId: 'STU-1002',
    name: 'Priya Patel',
    email: 'priya.patel@stanford.edu',
    department: 'Computer Science',
    grades: {
      'ASN-2024-01': { score: 96, status: 'Published' },
      'ASN-2024-02': { score: 94, status: 'Approved' },
      'ASN-2024-03': { score: 98, status: 'Published' },
      'ASN-2024-04': { score: 92, status: 'Published' },
      'ASN-2024-05': { score: 95, status: 'Approved' },
    },
  },
  {
    studentId: 'STU-1003',
    name: 'Rahul Verma',
    email: 'rahul.verma@stanford.edu',
    department: 'Software Engineering',
    grades: {
      'ASN-2024-01': { score: 74, status: 'Approved' },
      'ASN-2024-02': { score: 76, status: 'Approved' },
      'ASN-2024-03': { score: 70, status: 'Published' },
      'ASN-2024-04': { score: 72, status: 'Published' },
      'ASN-2024-05': { score: 68, status: 'Pending' },
    },
  },
  {
    studentId: 'STU-1004',
    name: 'Ananya Desai',
    email: 'ananya.desai@stanford.edu',
    department: 'Artificial Intelligence',
    grades: {
      'ASN-2024-01': { score: 95, status: 'Published' },
      'ASN-2024-02': { score: 98, status: 'Published' },
      'ASN-2024-03': { score: 92, status: 'Published' },
      'ASN-2024-04': { score: 89, status: 'Approved' },
      'ASN-2024-05': { score: 94, status: 'Approved' },
    },
  },
  {
    studentId: 'STU-1005',
    name: 'Rohan Mehta',
    email: 'rohan.mehta@stanford.edu',
    department: 'Computer Science',
    grades: {
      'ASN-2024-01': { score: 58, status: 'Pending' },
      'ASN-2024-02': { score: 64, status: 'Approved' },
      'ASN-2024-03': { score: 62, status: 'Published' },
      'ASN-2024-04': { score: 70, status: 'Published' },
      'ASN-2024-05': { score: 65, status: 'Pending' },
    },
  },
  {
    studentId: 'STU-1006',
    name: 'Neha Kapoor',
    email: 'neha.kapoor@stanford.edu',
    department: 'Data Science',
    grades: {
      'ASN-2024-01': { score: 86, status: 'Approved' },
      'ASN-2024-02': { score: 88, status: 'Approved' },
      'ASN-2024-03': { score: 90, status: 'Published' },
      'ASN-2024-04': { score: 84, status: 'Published' },
      'ASN-2024-05': { score: 85, status: 'Approved' },
    },
  },
  {
    studentId: 'STU-1007',
    name: 'Vikram Sengupta',
    email: 'vikram.s@stanford.edu',
    department: 'Computer Systems',
    grades: {
      'ASN-2024-01': { score: 72, status: 'Approved' },
      'ASN-2024-02': { score: 70, status: 'Approved' },
      'ASN-2024-03': { score: 64, status: 'Pending' },
      'ASN-2024-04': { score: 75, status: 'Published' },
      'ASN-2024-05': { score: 69, status: 'Pending' },
    },
  },
  {
    studentId: 'STU-1008',
    name: 'Sneha Rao',
    email: 'sneha.rao@stanford.edu',
    department: 'Artificial Intelligence',
    grades: {
      'ASN-2024-01': { score: 90, status: 'Published' },
      'ASN-2024-02': { score: 92, status: 'Approved' },
      'ASN-2024-03': { score: 88, status: 'Published' },
      'ASN-2024-04': { score: 92, status: 'Published' },
      'ASN-2024-05': { score: 89, status: 'Approved' },
    },
  },
  {
    studentId: 'STU-1009',
    name: 'Arjun Nambiar',
    email: 'arjun.n@stanford.edu',
    department: 'Software Engineering',
    grades: {
      'ASN-2024-01': { score: 78, status: 'Approved' },
      'ASN-2024-02': { score: 75, status: 'Approved' },
      'ASN-2024-03': { score: 80, status: 'Published' },
      'ASN-2024-04': { score: 79, status: 'Approved' },
      'ASN-2024-05': { score: 74, status: 'Pending' },
    },
  },
  {
    studentId: 'STU-1010',
    name: 'Kavita Joshi',
    email: 'kavita.j@stanford.edu',
    department: 'Data Science',
    grades: {
      'ASN-2024-01': { score: 84, status: 'Approved' },
      'ASN-2024-02': { score: 86, status: 'Approved' },
      'ASN-2024-03': { score: 82, status: 'Published' },
      'ASN-2024-04': { score: 85, status: 'Published' },
      'ASN-2024-05': { score: 84, status: 'Pending' },
    },
  },
];

const calculateAverage = (grades) => {
  const scores = Object.values(grades).map((g) => g.score);
  if (scores.length === 0) return 0;
  const sum = scores.reduce((a, b) => a + b, 0);
  return (sum / scores.length).toFixed(1);
};

const getLetterGrade = (avg) => {
  const n = parseFloat(avg);
  if (n >= 93) return { grade: 'A', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300' };
  if (n >= 90) return { grade: 'A-', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300' };
  if (n >= 87) return { grade: 'B+', color: 'text-brand-600 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-300' };
  if (n >= 83) return { grade: 'B', color: 'text-brand-600 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-300' };
  if (n >= 80) return { grade: 'B-', color: 'text-brand-600 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-300' };
  if (n >= 77) return { grade: 'C+', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300' };
  if (n >= 70) return { grade: 'C', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300' };
  return { grade: 'D/F', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300' };
};

export default function Gradebook() {
  const { gradebook: records, setGradebook: setRecords } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [sortBy, setSortBy] = useState('score-desc'); // score-desc, score-asc, name-asc

  // Grade edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeEditingItem, setActiveEditingItem] = useState(null);
  const [editScoreValue, setEditScoreValue] = useState(0);

  // Student profile modal
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Unique departments for filter
  const departments = ['All', ...Array.from(new Set(records.map((r) => r.department)))];

  const handleEditGradeClick = (student, assignmentId) => {
    const gradeObj = student.grades[assignmentId];
    if (!gradeObj) return;

    setActiveEditingItem({
      studentId: student.studentId,
      studentName: student.name,
      assignmentId,
      assignmentTitle:
        mockAssignments.find((a) => a.id === assignmentId)?.title || assignmentId,
      currentScore: gradeObj.score,
      status: gradeObj.status,
    });
    setEditScoreValue(gradeObj.score);
    setEditModalOpen(true);
  };

  const handleSaveEditedScore = (e) => {
    e.preventDefault();
    if (!activeEditingItem) return;

    const validated = Math.max(0, Math.min(100, Number(editScoreValue) || 0));

    const updated = records.map((r) => {
      if (r.studentId === activeEditingItem.studentId) {
        return {
          ...r,
          grades: {
            ...r.grades,
            [activeEditingItem.assignmentId]: {
              score: validated,
              status: 'Approved',
            },
          },
        };
      }
      return r;
    });

    setRecords(updated);
    setEditModalOpen(false);
    toast.success(`Updated score for ${activeEditingItem.studentName} to ${validated}/100`);
  };

  const handlePublishAllApproved = () => {
    let count = 0;
    const updated = records.map((r) => {
      const newGrades = { ...r.grades };
      Object.keys(newGrades).forEach((asnKey) => {
        if (newGrades[asnKey].status === 'Approved') {
          newGrades[asnKey] = { ...newGrades[asnKey], status: 'Published' };
          count++;
        }
      });
      return { ...r, grades: newGrades };
    });

    setRecords(updated);
    if (count > 0) {
      toast.success(`Successfully published ${count} approved grades to LMS (Canvas & Blackboard)!`);
    } else {
      toast('All approved grades have already been published.', { icon: 'ℹ️' });
    }
  };

  const exportGradebookCSV = () => {
    const headers = [
      'Student Name',
      'Student ID',
      'Department',
      'CS-229 (ML)',
      'CS-244B (Dist Sys)',
      'CS-231N (Vision)',
      'CS-140 (OS)',
      'CS-224N (NLP)',
      'Cumulative Average',
      'Letter Grade',
    ];

    const rows = filteredRecords.map((r) => {
      const avg = calculateAverage(r.grades);
      const letter = getLetterGrade(avg).grade;
      return [
        `"${r.name}"`,
        r.studentId,
        `"${r.department}"`,
        r.grades['ASN-2024-01']?.score ?? '-',
        r.grades['ASN-2024-02']?.score ?? '-',
        r.grades['ASN-2024-03']?.score ?? '-',
        r.grades['ASN-2024-04']?.score ?? '-',
        r.grades['ASN-2024-05']?.score ?? '-',
        `${avg}%`,
        letter,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `gradeguard_gradebook_registry.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Gradebook exported as CSV');
  };

  // Filter & Sort
  const filteredRecords = records
    .filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.studentId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept =
        departmentFilter === 'All' || r.department === departmentFilter;
      return matchesSearch && matchesDept;
    })
    .sort((a, b) => {
      if (sortBy === 'score-desc') {
        return calculateAverage(b.grades) - calculateAverage(a.grades);
      }
      if (sortBy === 'score-asc') {
        return calculateAverage(a.grades) - calculateAverage(b.grades);
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Digital Academic Gradebook
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Certified grades registry, individual student performance sheets, and LMS publication station.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={exportGradebookCSV} icon={Download}>
            Export Gradebook
          </Button>
          <Button variant="primary" size="sm" onClick={handlePublishAllApproved} icon={Send}>
            Publish Approved Grades
          </Button>
        </div>
      </div>

      {/* 2. Filter & Controls Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search students by name or university ID..."
            className="w-full text-xs sm:text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="score-desc">Average: High to Low</option>
            <option value="score-asc">Average: Low to High</option>
            <option value="name-asc">Student Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* 3. Comprehensive Gradebook Ledger Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200/80 dark:border-slate-800">
              <tr>
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-3 text-center">CS-229 (ML)</th>
                <th className="py-3 px-3 text-center">CS-244B (Dist Sys)</th>
                <th className="py-3 px-3 text-center">CS-231N (Vision)</th>
                <th className="py-3 px-3 text-center">CS-140 (OS)</th>
                <th className="py-3 px-3 text-center">CS-224N (NLP)</th>
                <th className="py-3 px-4 text-center">Cumulative Avg</th>
                <th className="py-3 px-4 text-center">Grade</th>
                <th className="py-3 px-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filteredRecords.map((r) => {
                const avg = calculateAverage(r.grades);
                const letter = getLetterGrade(avg);

                return (
                  <tr
                    key={r.studentId}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    {/* Student Info */}
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 font-bold flex items-center justify-center text-xs shrink-0">
                          {r.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {r.studentId} • {r.department}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Assignment 1 to 5 */}
                    {['ASN-2024-01', 'ASN-2024-02', 'ASN-2024-03', 'ASN-2024-04', 'ASN-2024-05'].map(
                      (asnId) => {
                        const gradeItem = r.grades[asnId];
                        const isApproved = gradeItem?.status === 'Approved';
                        const isPublished = gradeItem?.status === 'Published';

                        return (
                          <td
                            key={asnId}
                            className="py-3.5 px-3 text-center whitespace-nowrap"
                          >
                            {gradeItem ? (
                              <button
                                onClick={() => handleEditGradeClick(r, asnId)}
                                className={`group/btn inline-flex items-center gap-1 font-semibold px-2 py-1 rounded-md text-xs transition-all ${
                                  isPublished
                                    ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 hover:ring-1 hover:ring-slate-300'
                                    : isApproved
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:ring-1 hover:ring-emerald-400'
                                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 hover:ring-1 hover:ring-amber-400'
                                }`}
                                title={`Click to edit (${gradeItem.status})`}
                              >
                                <span>{gradeItem.score}</span>
                                {isPublished ? (
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                ) : isApproved ? (
                                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                ) : (
                                  <Clock className="w-3 h-3 text-amber-500" />
                                )}
                              </button>
                            ) : (
                              <span className="text-slate-300 dark:text-slate-600">-</span>
                            )}
                          </td>
                        );
                      }
                    )}

                    {/* Cumulative Avg */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {avg}%
                      </span>
                    </td>

                    {/* Letter Grade */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block font-extrabold px-2.5 py-0.5 rounded-md text-xs ${letter.color}`}
                      >
                        {letter.grade}
                      </span>
                    </td>

                    {/* Action: View Sheet */}
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedStudent(r)}
                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center justify-end gap-1 ml-auto"
                      >
                        Performance <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Edit Grade Modal */}
      {activeEditingItem && (
        <Modal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title="Edit Approved Grade"
          subtitle={`Calibrate score for ${activeEditingItem.studentName}`}
        >
          <form onSubmit={handleSaveEditedScore} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Assignment
              </label>
              <input
                type="text"
                disabled
                value={activeEditingItem.assignmentTitle}
                className="w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Adjusted Score (0-100) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={editScoreValue}
                  onChange={(e) => setEditScoreValue(e.target.value)}
                  className="w-full text-base font-bold px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Publishing Status
                </label>
                <div className="text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                  Approved & Certified
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400">
              Note: Updating this grade recalibrates the student's cumulative average and marks it as Approved for LMS sync.
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="secondary" size="md" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Confirm & Save Grade
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* 5. Individual Student Performance Sheet Drawer */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          title={`${selectedStudent.name} — Academic Transcript`}
          subtitle={`${selectedStudent.studentId} • ${selectedStudent.department}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400 block">
                  Cumulative Weighted Average
                </span>
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {calculateAverage(selectedStudent.grades)}%
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] uppercase font-bold text-slate-400 block">
                  Current Standing
                </span>
                <span className="text-sm font-bold text-brand-600 dark:text-brand-400">
                  Top 15% of Cohort
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Course Assignment Evaluations:
              </h4>

              {Object.entries(selectedStudent.grades).map(([asnId, data]) => {
                const meta = mockAssignments.find((a) => a.id === asnId);

                return (
                  <div
                    key={asnId}
                    className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {meta?.title || asnId}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {meta?.subject || 'Course Module'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {data.score} / 100
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          data.status === 'Published'
                            ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            : data.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {data.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setSelectedStudent(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
