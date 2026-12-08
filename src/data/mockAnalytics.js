export const mockPerformanceData = [
  { name: 'Assignment 1', avgScore: 74.2, topScore: 98, passingRate: 91 },
  { name: 'Assignment 2', avgScore: 78.6, topScore: 99, passingRate: 94 },
  { name: 'Assignment 3', avgScore: 82.1, topScore: 100, passingRate: 96 },
  { name: 'Assignment 4', avgScore: 76.8, topScore: 95, passingRate: 89 },
  { name: 'Assignment 5', avgScore: 81.4, topScore: 98, passingRate: 95 },
];

export const mockSubmissionStatusData = [
  { name: 'Approved / Reviewed', value: 168, color: '#10b981' }, // Emerald
  { name: 'Pending Evaluation', value: 48, color: '#f59e0b' },  // Amber
  { name: 'Flagged / Needs Review', value: 32, color: '#ef4444' }, // Rose
];

export const mockOriginalityDistribution = [
  { range: '90-100% (High Originality)', count: 142, color: '#10b981' },
  { range: '80-89% (Acceptable)', count: 74, color: '#3b82f6' },
  { range: '70-79% (Moderate Match)', count: 20, color: '#f59e0b' },
  { range: '< 70% (High Risk / Flagged)', count: 12, color: '#ef4444' },
];

export const mockRecentActivities = [
  {
    id: 'act-1',
    type: 'flag',
    title: 'Plagiarism Flag Detected',
    description: 'Rohan Mehta (STU-1005) flagged with 34% similarity index.',
    time: '14 minutes ago',
    tag: 'Flagged',
    tagColor: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
  },
  {
    id: 'act-2',
    type: 'evaluated',
    title: 'AI Evaluation Complete',
    description: 'Aarav Sharma (STU-1001) evaluated for CS-229 Assignment (Suggested: 82/100).',
    time: '42 minutes ago',
    tag: 'Evaluated',
    tagColor: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
  },
  {
    id: 'act-3',
    type: 'publish',
    title: 'Final Grade Approved & Published',
    description: 'Priya Patel (STU-1002) awarded 96/100 and published to gradebook.',
    time: '2 hours ago',
    tag: 'Published',
    tagColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  },
  {
    id: 'act-4',
    type: 'upload',
    title: 'New Student Submission Ingested',
    description: 'Devansh Kulkarni (STU-1011) uploaded devansh_transformer_analysis.pdf.',
    time: '4 hours ago',
    tag: 'Uploaded',
    tagColor: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  {
    id: 'act-5',
    type: 'ai-flag',
    title: 'Synthetic AI Pattern Flag',
    description: 'Vikram Sengupta (STU-1007) scored 62% synthetic probability on Vision Transformers.',
    time: '6 hours ago',
    tag: 'AI Alert',
    tagColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  },
];

