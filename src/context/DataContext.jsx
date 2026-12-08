import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockAssignments } from '../data/mockAssignments';
import { mockSubmissions } from '../data/mockSubmissions';
import { mockStudents } from '../data/mockStudents';
import { supabase } from '../lib/supabaseClient';
import {
  evaluateSubmissionWithGemini,
  checkPlagiarismWithGemini,
  detectAIContentWithGemini,
} from '../lib/geminiService';

const STORAGE_KEYS = {
  ASSIGNMENTS: 'gradeguard_assignments',
  SUBMISSIONS: 'gradeguard_submissions',
  GRADEBOOK: 'gradeguard_gradebook_records',
  SETTINGS: 'gradeguard_settings_config',
};

const defaultSettings = {
  fullName: 'Prof. David Miller',
  email: 'd.miller@stanford.edu',
  academicTitle: 'Associate Professor of Computer Science',
  department: 'Computer Science Department',
  institution: 'Stanford University',
  bio: 'Specializing in Distributed Systems, Machine Learning Foundations, and Consensus Protocols.',
  academicTerm: 'Fall 2026',
  lmsIntegration: 'Canvas LMS',
  autoSyncGrades: true,
  defaultPassingScore: 70,
  autoApproveHighConfidence: false,
  rubricStrictness: 'balanced',
  aiSensitivity: 'medium',
  flagThresholdPercent: 50,
  ignoreProperCitations: true,
  notifyHighPlagiarism: true,
  notifyHighAI: true,
  notifyBatchComplete: true,
  twoFactorAuth: true,
  sessionTimeout: '60',
};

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

const DataContext = createContext();

export function DataProvider({ children }) {
  // 1. Assignments
  const [assignments, setAssignments] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return mockAssignments;
  });

  // 2. Submissions
  const [submissions, setSubmissions] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return mockSubmissions;
  });

  // 3. Gradebook
  const [gradebook, setGradebook] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GRADEBOOK);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return initialGradebookRecords;
  });

  // 4. Settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) {
      try { return { ...defaultSettings, ...JSON.parse(saved) }; } catch (e) { console.error(e); }
    }
    return defaultSettings;
  });

  // Persist to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GRADEBOOK, JSON.stringify(gradebook));
  }, [gradebook]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Load live data from Supabase on mount
  useEffect(() => {
    async function loadSupabaseData() {
      try {
        const [asnRes, subRes] = await Promise.all([
          supabase.from('assignments').select('*'),
          supabase.from('submissions').select('*'),
        ]);

        if (asnRes.data && asnRes.data.length > 0) {
          setAssignments(asnRes.data.map(a => ({
            id: a.id,
            title: a.title,
            subject: a.subject,
            description: a.description,
            instructions: a.instructions,
            totalMarks: a.total_marks || 100,
            dueDate: a.due_date,
            status: a.status || 'Active',
            rubrics: a.rubrics || [],
            allowedFormats: a.allowed_formats,
            maxFileSizeMB: a.max_file_size_mb,
            studentCount: 32,
            submittedCount: 24,
          })));
        }

        if (subRes.data && subRes.data.length > 0) {
          setSubmissions(subRes.data.map(s => ({
            id: s.id,
            assignmentId: s.assignment_id,
            assignmentTitle: s.assignment_title,
            studentId: s.student_id,
            studentName: s.student_name,
            studentEmail: s.student_email,
            submissionDate: s.submission_date,
            fileName: s.file_name,
            fileContent: s.file_content,
            suggestedScore: s.suggested_score,
            approvedScore: s.approved_score,
            maxScore: s.max_score || 100,
            plagiarismSimilarity: s.plagiarism_similarity,
            aiProbability: s.ai_probability,
            status: s.status,
            rubricScores: s.rubric_scores,
            evaluation: s.evaluation,
            teacherNotes: s.teacher_notes,
            audioNote: s.audio_note,
          })));
        }
      } catch (err) {
        console.warn('Supabase fetch note: running in local cache mode', err);
      }
    }

    loadSupabaseData();
  }, []);

  // Update submission and synchronize with gradebook & Supabase
  const updateSubmission = (updatedSubmission) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === updatedSubmission.id ? updatedSubmission : s))
    );

    // Sync to Supabase
    try {
      supabase.from('submissions').update({
        suggested_score: updatedSubmission.suggestedScore,
        approved_score: updatedSubmission.approvedScore,
        plagiarism_similarity: updatedSubmission.plagiarismSimilarity,
        ai_probability: updatedSubmission.aiProbability,
        status: updatedSubmission.status,
        rubric_scores: updatedSubmission.rubricScores,
        evaluation: updatedSubmission.evaluation,
        teacher_notes: updatedSubmission.teacherNotes,
        audio_note: updatedSubmission.audioNote,
      }).eq('id', updatedSubmission.id).then();
    } catch (e) {
      console.warn('Supabase sync note:', e);
    }

    // If grade approved, reflect in gradebook
    if (updatedSubmission.status === 'Approved' && updatedSubmission.approvedScore != null) {
      setGradebook((prev) =>
        prev.map((student) => {
          if (student.studentId === updatedSubmission.studentId) {
            return {
              ...student,
              grades: {
                ...student.grades,
                [updatedSubmission.assignmentId]: {
                  score: updatedSubmission.approvedScore,
                  status: 'Approved',
                },
              },
            };
          }
          return student;
        })
      );
    }
  };

  // Add new student submission
  const addSubmission = (newSub) => {
    setSubmissions((prev) => [newSub, ...prev]);

    setGradebook((prev) => {
      const exists = prev.some((s) => s.studentId === newSub.studentId);
      if (exists) {
        return prev.map((s) => {
          if (s.studentId === newSub.studentId) {
            return {
              ...s,
              grades: {
                ...s.grades,
                [newSub.assignmentId]: { score: 0, status: 'Pending' },
              },
            };
          }
          return s;
        });
      }
      return [
        ...prev,
        {
          studentId: newSub.studentId,
          name: newSub.studentName,
          email: newSub.studentEmail || `${newSub.studentId.toLowerCase()}@stanford.edu`,
          department: 'Computer Science',
          grades: {
            [newSub.assignmentId]: { score: 0, status: 'Pending' },
          },
        },
      ];
    });

    try {
      supabase.from('submissions').insert([
        {
          id: newSub.id,
          assignment_id: newSub.assignmentId,
          assignment_title: newSub.assignmentTitle,
          student_id: newSub.studentId,
          student_name: newSub.studentName,
          student_email: newSub.studentEmail,
          submission_date: newSub.submissionDate,
          file_name: newSub.fileName,
          file_content: newSub.fileContent,
          suggested_score: newSub.suggestedScore || 0,
          approved_score: null,
          max_score: newSub.maxScore || 100,
          plagiarism_similarity: newSub.plagiarismSimilarity || 0,
          ai_probability: newSub.aiProbability || 0,
          status: 'Pending',
          rubric_scores: newSub.rubricScores || [],
          evaluation: newSub.evaluation || {},
          teacher_notes: '',
        },
      ]).then();
    } catch (e) {
      console.warn('Supabase addSubmission sync note:', e);
    }
  };

  // Create or update assignment in state & Supabase
  const saveAssignment = (assignmentData) => {
    setAssignments((prev) => {
      const exists = prev.some((a) => a.id === assignmentData.id);
      if (exists) {
        return prev.map((a) => (a.id === assignmentData.id ? assignmentData : a));
      }
      return [assignmentData, ...prev];
    });

    try {
      supabase.from('assignments').upsert({
        id: assignmentData.id,
        title: assignmentData.title,
        subject: assignmentData.subject,
        description: assignmentData.description,
        instructions: assignmentData.instructions,
        total_marks: assignmentData.totalMarks || 100,
        due_date: assignmentData.dueDate,
        status: assignmentData.status || 'Active',
        rubrics: assignmentData.rubrics || [],
      }).then();
    } catch (e) {
      console.warn('Supabase assignment sync note:', e);
    }
  };

  // Delete assignment from state & Supabase
  const deleteAssignment = (assignmentId) => {
    setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
    try {
      supabase.from('assignments').delete().eq('id', assignmentId).then();
    } catch (e) {
      console.warn('Supabase delete sync note:', e);
    }
  };

  // Update instructor settings
  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <DataContext.Provider
      value={{
        assignments,
        submissions,
        gradebook,
        settings,
        setAssignments,
        setSubmissions,
        setGradebook,
        setSettings,
        updateSubmission,
        addSubmission,
        saveAssignment,
        deleteAssignment,
        updateSettings,
        evaluateSubmissionWithGemini,
        checkPlagiarismWithGemini,
        detectAIContentWithGemini,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

