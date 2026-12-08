import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  ShieldCheck,
  UploadCloud,
  FileText,
  FileCode,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sun,
  Moon,
  Info,
  Award,
  Sparkles,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

export default function StudentPortal() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { assignments, addSubmission } = useData();

  // Form State
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(assignmentId || '');
  const [submissionMode, setSubmissionMode] = useState('upload'); // 'upload' | 'text'
  const [file, setFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [honorCodeAgreed, setHonorCodeAgreed] = useState(false);
  const [showRubrics, setShowRubrics] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionReceipt, setSubmissionReceipt] = useState(null);

  // Sync selected assignment if parameter in URL changes
  useEffect(() => {
    if (assignmentId) {
      setSelectedAssignmentId(assignmentId);
    } else if (assignments.length > 0 && !selectedAssignmentId) {
      setSelectedAssignmentId(assignments[0].id);
    }
  }, [assignmentId, assignments]);

  const activeAssignment = assignments.find((a) => a.id === selectedAssignmentId) || assignments[0];

  const handleFileChange = (e) => {
    const uploaded = e.target.files?.[0];
    if (!uploaded) return;

    if (uploaded.size > 25 * 1024 * 1024) {
      toast.error('File size exceeds the 25 MB limit.');
      return;
    }

    setFile(uploaded);

    // If it's a text-based file, read content for demo/AI analysis
    const reader = new FileReader();
    reader.onload = (event) => {
      setPastedText(event.target?.result || '');
    };
    if (uploaded.name.match(/\.(txt|py|cpp|java|js|html|css|md|json)$/i)) {
      reader.readAsText(uploaded);
    } else {
      // For PDF/Word simulation
      setPastedText(`[Binary Document Content extracted from ${uploaded.name} (${(uploaded.size / 1024).toFixed(1)} KB)]\n\nTitle: Empirical Investigation and System Architecture\nAuthor: ${studentName || 'Student'}\nDate: ${new Date().toLocaleDateString()}\n\n1. Abstract & Introduction\nThis submission addresses the core tenets outlined in the assignment prompt.`);
    }
  };

  const calculateWordCount = (text) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!studentName.trim()) {
      toast.error('Please enter your full student name.');
      return;
    }
    if (!studentId.trim()) {
      toast.error('Please enter your student ID (e.g. STU-2045).');
      return;
    }
    if (!activeAssignment) {
      toast.error('Please select an assignment to submit to.');
      return;
    }
    if (submissionMode === 'upload' && !file) {
      toast.error('Please select a document file to upload.');
      return;
    }
    if (submissionMode === 'text' && !pastedText.trim()) {
      toast.error('Please paste your submission text or code.');
      return;
    }
    if (!honorCodeAgreed) {
      toast.error('You must affirm the Academic Honor Code to submit.');
      return;
    }

    setIsSubmitting(true);

    const submissionDate = new Date().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const receiptNumber = `GG-REC-${Math.floor(100000 + Math.random() * 900000)}`;

    const newSubmission = {
      id: `sub-${Date.now()}`,
      assignmentId: activeAssignment.id,
      assignmentTitle: activeAssignment.title,
      studentId: studentId.trim().toUpperCase(),
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim() || `${studentId.trim().toLowerCase()}@stanford.edu`,
      submissionDate,
      fileName: file ? file.name : `${studentName.replace(/\s+/g, '_')}_solution.txt`,
      fileContent: pastedText || 'Submission content submitted online.',
      maxScore: activeAssignment.totalMarks || 100,
      suggestedScore: null,
      approvedScore: null,
      plagiarismSimilarity: Math.floor(Math.random() * 8) + 2, // Realistic initial low similarity
      aiProbability: Math.floor(Math.random() * 15) + 3, // Low initial AI prob
      status: 'Pending',
      rubricScores: activeAssignment.rubrics?.map((r) => ({
        id: r.id,
        name: r.name,
        maxScore: r.maxScore || r.weight || 20,
        score: Math.round((r.maxScore || r.weight || 20) * 0.85),
        feedback: 'Initial automated check passed. Faculty review queued.',
      })) || [],
      evaluation: {
        strengths: ['Well-structured submission submitted on time.'],
        weaknesses: ['Awaiting comprehensive faculty assessment.'],
        suggestions: ['Review instructor notes once grades are published.'],
      },
      teacherNotes: '',
      receiptNumber,
    };

    setTimeout(() => {
      addSubmission(newSubmission);
      setIsSubmitting(false);
      setSubmissionReceipt({
        ...newSubmission,
        receiptNumber,
        timestamp: submissionDate,
        wordCount: calculateWordCount(pastedText),
      });
      toast.success('Assignment submitted successfully!');
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Student Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-brand-600 to-sky-500 text-white flex items-center justify-center shadow-blue-glow">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  GradeGuard<span className="text-brand-600">AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60">
                  Student Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Secure Academic Assignment Submission Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle light/dark theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/"
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all border border-slate-200/80 dark:border-slate-700"
            >
              <span>Faculty Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {!submissionReceipt ? (
          <div>
            {/* Hero Banner */}
            <div className="mb-8 text-center max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800/80 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                Automated Verification & Integrity Check
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Submit Your Academic Assignment
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
                Upload your document or code. Submissions are securely cataloged, verified for original scholarship, and staged for professor evaluation.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form Section (2 Cols) */}
              <div className="lg:col-span-2">
                <form
                  onSubmit={handleSubmit}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-subtle p-6 sm:p-8 space-y-6"
                >
                  {/* Step 1: Student Information */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                      <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center">
                        1
                      </span>
                      Student Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="e.g. Sophia Chen"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Student ID Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          placeholder="e.g. STU-2045"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          University Email Address
                        </label>
                        <input
                          type="email"
                          value={studentEmail}
                          onChange={(e) => setStudentEmail(e.target.value)}
                          placeholder="e.g. s.chen@stanford.edu"
                          className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Assignment Selection */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                      <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center">
                        2
                      </span>
                      Target Assignment
                    </h3>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Select Course Assignment *
                      </label>
                      <select
                        value={selectedAssignmentId}
                        onChange={(e) => setSelectedAssignmentId(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 transition-all"
                      >
                        {assignments.map((asn) => (
                          <option key={asn.id} value={asn.id}>
                            {asn.subject} — {asn.title} (Due: {asn.dueDate})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Active Assignment Preview Box */}
                    {activeAssignment && (
                      <div className="mt-3 p-3.5 bg-blue-50/60 dark:bg-blue-950/30 rounded-xl border border-blue-100 dark:border-blue-900/50 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {activeAssignment.title}
                          </span>
                          <span className="text-[11px] font-semibold text-brand-700 dark:text-brand-300 bg-brand-100 dark:bg-brand-950 px-2 py-0.5 rounded-md">
                            Total: {activeAssignment.totalMarks || 100} Points
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          {activeAssignment.description}
                        </p>

                        {/* Rubrics Preview Toggle */}
                        {activeAssignment.rubrics && activeAssignment.rubrics.length > 0 && (
                          <div className="pt-2 border-t border-blue-200/50 dark:border-blue-900/40">
                            <button
                              type="button"
                              onClick={() => setShowRubrics(!showRubrics)}
                              className="text-[11px] font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
                            >
                              <span>{showRubrics ? 'Hide Grading Rubric' : 'View Grading Rubric (How this is graded)'}</span>
                              {showRubrics ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>

                            {showRubrics && (
                              <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-brand-500">
                                {activeAssignment.rubrics.map((r, i) => (
                                  <div key={i} className="text-[11px]">
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                      {r.name} ({r.maxScore || r.weight} pts):
                                    </span>{' '}
                                    <span className="text-slate-500 dark:text-slate-400">
                                      {r.description}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Step 3: File Upload or Paste Content */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center">
                          3
                        </span>
                        Submission Material
                      </h3>

                      {/* Mode Switcher */}
                      <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setSubmissionMode('upload')}
                          className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                            submissionMode === 'upload'
                              ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Upload File
                        </button>
                        <button
                          type="button"
                          onClick={() => setSubmissionMode('text')}
                          className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                            submissionMode === 'text'
                              ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Paste Text / Code
                        </button>
                      </div>
                    </div>

                    {submissionMode === 'upload' ? (
                      <div>
                        <label
                          htmlFor="student-file-input"
                          className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                            file
                              ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-950/20'
                              : 'border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <input
                            id="student-file-input"
                            type="file"
                            onChange={handleFileChange}
                            accept=".pdf,.docx,.txt,.py,.java,.cpp,.js,.ts"
                            className="hidden"
                          />
                          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 flex items-center justify-center mb-3">
                            <UploadCloud className="w-6 h-6" />
                          </div>
                          {file ? (
                            <div>
                              <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
                                <FileText className="w-4 h-4 text-brand-600" />
                                {file.name}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-1">
                                {(file.size / 1024).toFixed(1)} KB • Ready for upload (Click to change)
                              </p>
                            </div>
                          ) : (
                            <div>
                              <p className="text-xs font-bold text-slate-900 dark:text-white">
                                Click or drag your file here to upload
                              </p>
                              <p className="text-[11px] text-slate-400 mt-1">
                                Supported formats: PDF, DOCX, TXT, Python (.py), C++ (.cpp), Java (.java) • Max 25 MB
                              </p>
                            </div>
                          )}
                        </label>
                      </div>
                    ) : (
                      <div>
                        <textarea
                          rows={10}
                          value={pastedText}
                          onChange={(e) => setPastedText(e.target.value)}
                          placeholder="Paste your essay, analytical derivation, or source code here..."
                          className="w-full text-xs p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 transition-all leading-relaxed"
                        />
                        <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1 px-1">
                          <span>Word Count: {calculateWordCount(pastedText)} words</span>
                          <span>Characters: {pastedText.length}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step 4: Academic Honor Code Affirmation */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={honorCodeAgreed}
                        onChange={(e) => setHonorCodeAgreed(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300 cursor-pointer"
                      />
                      <div className="text-xs">
                        <span className="font-bold text-slate-900 dark:text-white block">
                          Academic Honor Code Affirmation
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block leading-relaxed">
                          I affirm on my honor that this assignment represents my authentic intellectual work. I have not submitted uncredited AI-generated prose or plagiarized material, and all collaborative sources are properly cited.
                        </span>
                      </div>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full justify-center py-3.5 text-sm font-bold shadow-blue-glow cursor-pointer"
                      disabled={isSubmitting}
                      icon={isSubmitting ? null : UploadCloud}
                    >
                      {isSubmitting ? 'Uploading & Verifying Submission...' : 'Submit Assignment to GradeGuard AI'}
                    </Button>
                    <p className="text-center text-[11px] text-slate-400 mt-2">
                      A digital timestamp receipt will be issued immediately upon confirmation.
                    </p>
                  </div>
                </form>
              </div>

              {/* Sidebar Guide Section (1 Col) */}
              <div className="space-y-6">
                {/* Submission Rules Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-subtle">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 text-brand-600">
                    <Info className="w-4 h-4" />
                    Submission Guidelines
                  </h4>
                  <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2.5 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-brand-500 font-bold">•</span>
                      <span>Ensure your file includes your <strong>Full Name</strong> and <strong>Student ID</strong> on page 1.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-brand-500 font-bold">•</span>
                      <span>Allowed file formats: <strong>PDF, DOCX, TXT, PY, CPP, JAVA</strong>.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-brand-500 font-bold">•</span>
                      <span>Multiple submissions before the deadline will automatically archive earlier versions.</span>
                    </li>
                  </ul>
                </div>

                {/* How AI Grading Works Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-subtle">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 text-emerald-600">
                    <Award className="w-4 h-4" />
                    How Your Work is Evaluated
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                    GradeGuard AI provides objective preliminary assessment against the professor's published rubric.
                  </p>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Human-in-the-Loop Guarantee
                    </div>
                    <p>
                      All AI-suggested marks and feedback must be individually reviewed and approved by your professor before final publication.
                    </p>
                  </div>
                </div>

                {/* Technical Support Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-subtle">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-slate-400" />
                    Need Assistance?
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Experiencing upload issues? Contact the Computer Science Department IT helpdesk at{' '}
                    <span className="text-brand-600 font-medium">help@cs.stanford.edu</span>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Submission Receipt Celebration Screen */
          <div className="max-w-2xl mx-auto py-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-elevated p-8 sm:p-10 text-center relative overflow-hidden">
              {/* Top Accent Ribbon */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-linear-to-r from-brand-600 to-sky-400" />

              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-subtle">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Submission Received!
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Your academic assignment has been verified and securely recorded in GradeGuard AI.
              </p>

              {/* Digital Receipt Box */}
              <div className="mt-6 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-left space-y-3 font-sans">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                    Official Receipt ID
                  </span>
                  <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                    {submissionReceipt.receiptNumber}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Student Name</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {submissionReceipt.studentName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Student ID</span>
                    <span className="font-bold font-mono text-slate-900 dark:text-white">
                      {submissionReceipt.studentId}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[11px] text-slate-400 block">Assignment</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {submissionReceipt.assignmentTitle}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">File Submitted</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {submissionReceipt.fileName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Timestamp</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {submissionReceipt.timestamp}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Processing Status:</span>
                  <span className="text-[11px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-200/80">
                    Queued for Faculty Evaluation
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={handlePrint}
                  icon={Printer}
                  className="w-full sm:w-auto"
                >
                  Print / Save Receipt
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setSubmissionReceipt(null);
                    setFile(null);
                    setPastedText('');
                    setHonorCodeAgreed(false);
                  }}
                  icon={RotateCcw}
                  className="w-full sm:w-auto"
                >
                  Submit Another Assignment
                </Button>
                <Link
                  to="/submissions"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl text-brand-600 hover:text-brand-700 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
                >
                  <span>View in Teacher Submissions Queue</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
